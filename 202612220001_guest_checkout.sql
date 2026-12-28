alter table public.orders
  alter column user_id drop not null,
  add column guest_tracking_token_hash text;

create function public.place_guest_order(
  p_items jsonb,
  p_address jsonb,
  p_access_token text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_item record;
  v_product_id uuid;
  v_quantity integer;
  v_subtotal numeric(12, 2);
  v_item_count integer;
  v_unique_count integer;
begin
  if auth.uid() is not null then
    raise exception 'Sign out before placing a guest order.';
  end if;

  if coalesce(jsonb_typeof(p_items), '') <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Your cart is empty.';
  end if;
  if jsonb_typeof(p_address) <> 'object' then
    raise exception 'Enter a valid delivery address.';
  end if;
  if coalesce(trim(p_address->>'recipient_name'), '') = ''
    or coalesce(trim(p_address->>'phone'), '') = ''
    or coalesce(trim(p_address->>'line1'), '') = ''
    or coalesce(trim(p_address->>'city'), '') = ''
    or coalesce(trim(p_address->>'region'), '') = ''
    or coalesce(trim(p_address->>'postal_code'), '') = ''
    or coalesce(trim(p_address->>'country'), '') = '' then
    raise exception 'Enter your name, phone, and complete delivery address.';
  end if;
  if coalesce(p_access_token, '') !~ '^[a-f0-9]{64}$' then
    raise exception 'Unable to create a secure order tracking link.';
  end if;

  for v_item in select value as data from jsonb_array_elements(p_items)
  loop
    if jsonb_typeof(v_item.data->'product_id') <> 'string'
      or coalesce(v_item.data->>'quantity', '') !~ '^[1-9][0-9]{0,8}$' then
      raise exception 'Your cart contains an invalid item.';
    end if;

    v_product_id := (v_item.data->>'product_id')::uuid;
    v_quantity := (v_item.data->>'quantity')::integer;
    perform 1
    from public.products
    where id = v_product_id and active and stock_quantity >= v_quantity
    for update;
    if not found then
      raise exception 'A product is no longer available in the requested quantity.';
    end if;
  end loop;

  select count(*), count(distinct (value->>'product_id')::uuid)
  into v_item_count, v_unique_count
  from jsonb_array_elements(p_items);
  if v_item_count <> v_unique_count then
    raise exception 'Your cart contains a duplicate item.';
  end if;

  select coalesce(sum(p.price * (entry.value->>'quantity')::integer), 0)::numeric(12, 2)
  into v_subtotal
  from jsonb_array_elements(p_items) as entry(value)
  join public.products p on p.id = (entry.value->>'product_id')::uuid
  where p.active;

  insert into public.orders (
    user_id, status, payment_method, subtotal, total, recipient_name, phone,
    address_line1, address_line2, city, region, postal_code, country,
    guest_tracking_token_hash
  ) values (
    null, 'pending', 'cash_on_delivery', v_subtotal, v_subtotal,
    trim(p_address->>'recipient_name'), trim(p_address->>'phone'),
    trim(p_address->>'line1'), coalesce(trim(p_address->>'line2'), ''),
    trim(p_address->>'city'), trim(p_address->>'region'),
    trim(p_address->>'postal_code'), trim(p_address->>'country'),
    md5(p_access_token)
  ) returning * into v_order;

  insert into public.order_items (
    order_id, product_id, product_name, product_image, unit_price, quantity, line_total
  )
  select v_order.id, p.id, p.name, coalesce(p.image_urls[1], ''), p.price,
    (entry.value->>'quantity')::integer,
    p.price * (entry.value->>'quantity')::integer
  from jsonb_array_elements(p_items) as entry(value)
  join public.products p on p.id = (entry.value->>'product_id')::uuid
  where p.active;

  update public.products p
  set stock_quantity = p.stock_quantity - (entry.value->>'quantity')::integer
  from jsonb_array_elements(p_items) as entry(value)
  where p.id = (entry.value->>'product_id')::uuid;

  return jsonb_build_object(
    'id', v_order.id,
    'order_number', v_order.order_number,
    'status', v_order.status,
    'total', v_order.total,
    'created_at', v_order.created_at
  );
end;
$$;

create function public.track_guest_order(
  p_order_number text,
  p_access_token text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order jsonb;
begin
  if coalesce(p_access_token, '') !~ '^[a-f0-9]{64}$' then
    raise exception 'Order not found.';
  end if;

  select jsonb_build_object(
    'order_number', o.order_number,
    'status', o.status,
    'total', o.total,
    'created_at', o.created_at
  )
  into v_order
  from public.orders o
  where o.user_id is null
    and o.order_number = p_order_number
    and o.guest_tracking_token_hash = md5(p_access_token);

  if v_order is null then
    raise exception 'Order not found.';
  end if;
  return v_order;
end;
$$;

revoke all on function public.place_guest_order(jsonb, jsonb, text) from public;
revoke all on function public.track_guest_order(text, text) from public;
grant execute on function public.place_guest_order(jsonb, jsonb, text) to anon, authenticated;
grant execute on function public.track_guest_order(text, text) to anon, authenticated;
