alter table public.orders
  add column delivery_date date;

create index orders_delivery_date_status_idx
  on public.orders (delivery_date, status)
  where delivery_date is not null;

grant update (delivery_date) on public.orders to authenticated;

create or replace function public.track_guest_order(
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
    'delivery_date', o.delivery_date,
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

revoke all on function public.track_guest_order(text, text) from public;
grant execute on function public.track_guest_order(text, text) to anon, authenticated;
