-- Migración para proyectos que ya tienen la tabla public.products.
-- Ejecuta este archivo completo en el SQL Editor de Supabase antes de usar el panel actualizado.

alter table public.products
  add column if not exists cost numeric(12, 2) not null default 0,
  add column if not exists category text not null default 'other',
  add column if not exists category_other text,
  add column if not exists image_url text,
  add column if not exists image_path text;

-- Conserva los productos existentes y los deja identificados para su posterior clasificación.
update public.products
set category = 'other', category_other = 'Sin clasificar'
where category is null
   or category not in ('resale', 'professional_services', 'security', 'ecommerce_mentoring', 'other')
   or (category = 'other' and nullif(trim(category_other), '') is null);

alter table public.products alter column category set default 'resale';

 do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'products_cost_nonnegative_check' and conrelid = 'public.products'::regclass) then
    alter table public.products add constraint products_cost_nonnegative_check check (cost >= 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'products_price_at_least_cost_check' and conrelid = 'public.products'::regclass) then
    alter table public.products add constraint products_price_at_least_cost_check check (price >= cost);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'products_category_check' and conrelid = 'public.products'::regclass) then
    alter table public.products add constraint products_category_check check (category in ('resale', 'professional_services', 'security', 'ecommerce_mentoring', 'other'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'products_other_category_check' and conrelid = 'public.products'::regclass) then
    alter table public.products add constraint products_other_category_check check (
      (category = 'other' and category_other is not null and char_length(trim(category_other)) between 1 and 80)
      or (category <> 'other' and category_other is null)
    );
  end if;
end;
$$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "admins can upload product images" on storage.objects;
create policy "admins can upload product images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'product-images'
    and exists (select 1 from public.admin_users where admin_users.user_id = (select auth.uid()))
  );

drop policy if exists "admins can update product images" on storage.objects;
create policy "admins can update product images"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'product-images'
    and exists (select 1 from public.admin_users where admin_users.user_id = (select auth.uid()))
  )
  with check (
    bucket_id = 'product-images'
    and exists (select 1 from public.admin_users where admin_users.user_id = (select auth.uid()))
  );

drop policy if exists "admins can delete product images" on storage.objects;
create policy "admins can delete product images"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'product-images'
    and exists (select 1 from public.admin_users where admin_users.user_id = (select auth.uid()))
  );

create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete restrict,
  product_name text not null,
  customer_name text not null check (char_length(trim(customer_name)) between 1 and 120),
  customer_contact text,
  quantity integer not null check (quantity > 0),
  unit_cost numeric(12, 2) not null check (unit_cost >= 0),
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  total_usd numeric(12, 2) not null check (total_usd >= 0),
  profit_usd numeric(12, 2) not null,
  status text not null default 'sold' check (status in ('sold', 'delivered', 'follow_up', 'completed', 'warranty')),
  sale_date date not null default current_date,
  channel text check (channel is null or channel in ('whatsapp', 'instagram', 'web', 'walk_in', 'other')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.sales enable row level security;
revoke all on public.sales from anon, authenticated;
grant select, update, delete on public.sales to authenticated;

drop policy if exists "admins can read sales" on public.sales;
create policy "admins can read sales"
  on public.sales for select to authenticated
  using (exists (select 1 from public.admin_users where admin_users.user_id = (select auth.uid())));

drop policy if exists "admins can update sales" on public.sales;
create policy "admins can update sales"
  on public.sales for update to authenticated
  using (exists (select 1 from public.admin_users where admin_users.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admin_users where admin_users.user_id = (select auth.uid())));

drop policy if exists "admins can delete sales" on public.sales;
create policy "admins can delete sales"
  on public.sales for delete to authenticated
  using (exists (select 1 from public.admin_users where admin_users.user_id = (select auth.uid())));

drop trigger if exists sales_set_updated_at on public.sales;
create trigger sales_set_updated_at
  before update on public.sales
  for each row execute function public.set_updated_at();

create or replace function public.register_sale(
  sale_product_id uuid,
  sale_customer_name text,
  sale_customer_contact text,
  sale_quantity integer,
  sale_unit_price numeric,
  sale_status text,
  sale_date date,
  sale_channel text,
  sale_notes text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  product_record record;
  new_sale_id uuid;
begin
  if not exists (select 1 from public.admin_users where user_id = (select auth.uid())) then
    raise exception 'Solo un administrador puede registrar ventas';
  end if;
  if sale_quantity is null or sale_quantity < 1 then
    raise exception 'La cantidad debe ser mayor que cero';
  end if;
  if sale_unit_price is null or sale_unit_price < 0 then
    raise exception 'El precio no puede ser negativo';
  end if;
  if sale_status not in ('sold', 'delivered', 'follow_up', 'completed', 'warranty') then
    raise exception 'Estado de venta no válido';
  end if;
  if sale_channel is not null and sale_channel not in ('whatsapp', 'instagram', 'web', 'walk_in', 'other') then
    raise exception 'Canal de venta no válido';
  end if;
  select id, name, cost, stock into product_record
  from public.products where id = sale_product_id for update;
  if not found then
    raise exception 'El producto no existe';
  end if;
  if product_record.stock < sale_quantity then
    raise exception 'Stock insuficiente';
  end if;
  insert into public.sales (
    product_id, product_name, customer_name, customer_contact, quantity,
    unit_cost, unit_price, total_usd, profit_usd, status, sale_date, channel, notes
  )
  values (
    product_record.id, product_record.name, btrim(sale_customer_name), nullif(btrim(sale_customer_contact), ''),
    sale_quantity, product_record.cost, sale_unit_price,
    round(sale_unit_price * sale_quantity, 2),
    round((sale_unit_price - product_record.cost) * sale_quantity, 2),
    sale_status, coalesce(sale_date, current_date), sale_channel, nullif(btrim(sale_notes), '')
  )
  returning id into new_sale_id;
  update public.products set stock = stock - sale_quantity where id = product_record.id;
  return new_sale_id;
end;
$$;

create or replace function public.delete_sale(sale_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  sale_record record;
begin
  if not exists (select 1 from public.admin_users where user_id = (select auth.uid())) then
    raise exception 'Solo un administrador puede eliminar ventas';
  end if;
  select product_id, quantity into sale_record
  from public.sales where id = sale_id for update;
  if not found then
    raise exception 'La venta no existe';
  end if;
  update public.products set stock = stock + sale_record.quantity where id = sale_record.product_id;
  delete from public.sales where id = sale_id;
end;
$$;

grant execute on function public.register_sale(uuid, text, text, integer, numeric, text, date, text, text) to authenticated;
grant execute on function public.delete_sale(uuid) to authenticated;
