alter table public.products
  add column barcode text;

create unique index products_barcode_unique_idx
  on public.products (lower(barcode))
  where barcode is not null and btrim(barcode) <> '';

alter table public.order_items
  add column product_barcode text not null default '';

create function public.snapshot_order_item_barcode()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.product_barcode = '' and new.product_id is not null then
    select coalesce(p.barcode, '') into new.product_barcode
    from public.products p
    where p.id = new.product_id;
  end if;
  return new;
end;
$$;

create trigger order_items_snapshot_barcode
  before insert on public.order_items
  for each row execute function public.snapshot_order_item_barcode();

revoke all on function public.snapshot_order_item_barcode() from public;
