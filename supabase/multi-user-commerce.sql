-- Perfiles, permisos por rol y pedidos con comprobante para el esquema existente.
-- Ejecuta schema.sql y product-inventory-migration.sql antes de este archivo.

create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text,
  address text,
  cedula text,
  rif text,
  documentation_path text,
  role text not null default 'customer' check (role in ('admin', 'employee', 'customer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

create or replace function public.is_employee()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where user_id = (select auth.uid()) and role = 'employee'
  ) and not public.is_admin();
$$;

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (user_id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', '')
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists auth_user_created_profile on auth.users;
create trigger auth_user_created_profile
  after insert on auth.users
  for each row execute function public.create_profile_for_new_user();

insert into public.profiles (user_id, full_name, role)
select
  users.id,
  coalesce(users.raw_user_meta_data ->> 'full_name', users.raw_user_meta_data ->> 'name', ''),
  case when admins.user_id is not null then 'admin' else 'customer' end
from auth.users as users
left join public.admin_users as admins on admins.user_id = users.id
on conflict (user_id) do update
set role = case
  when exists (select 1 from public.admin_users where user_id = excluded.user_id) then 'admin'
  else public.profiles.role
end;

create or replace function public.sync_admin_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.profiles (user_id, role)
    values (new.user_id, 'admin')
    on conflict (user_id) do update set role = 'admin';
    return new;
  end if;

  update public.profiles
  set role = case when role = 'admin' then 'customer' else role end
  where user_id = old.user_id;
  return old;
end;
$$;

drop trigger if exists admin_users_sync_profile on public.admin_users;
create trigger admin_users_sync_profile
  after insert or delete on public.admin_users
  for each row execute function public.sync_admin_profile_role();

alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, phone, address, cedula, rif, documentation_path) on public.profiles to authenticated;

drop policy if exists "users and admins can read profiles" on public.profiles;
create policy "users and admins can read profiles"
  on public.profiles for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

drop policy if exists "users can update their profile" on public.profiles;
create policy "users can update their profile"
  on public.profiles for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "admins can manage profiles" on public.profiles;
create policy "admins can manage profiles"
  on public.profiles for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- El catálogo público no expone costo, utilidad ni rutas privadas de Storage.
create or replace view public.products_catalog
with (security_barrier = true)
as
select id, name, description, price, stock, category, category_other, image_url
from public.products;
revoke all on public.products_catalog from public;
grant select on public.products_catalog to anon, authenticated;

-- A los empleados no se les concede acceso directo a ventas: solo el RPC.
grant select, insert, update, delete on public.sales to authenticated;
drop policy if exists "admins can insert sales" on public.sales;
create policy "admins can insert sales"
  on public.sales for insert to authenticated
  with check (public.is_admin());

create table if not exists public.payment_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete restrict,
  customer_name text not null check (char_length(trim(customer_name)) between 1 and 120),
  customer_contact text not null check (char_length(trim(customer_contact)) between 1 and 120),
  delivery_address text not null check (char_length(trim(delivery_address)) between 1 and 500),
  bank_name text not null check (char_length(trim(bank_name)) between 2 and 100),
  bank_reference text not null check (char_length(trim(bank_reference)) between 4 and 80),
  payment_date date not null,
  amount numeric(12, 2) not null check (amount > 0),
  proof_path text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_notes text,
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index if not exists payment_orders_bank_reference_unique
  on public.payment_orders (lower(bank_name), bank_reference);

create table if not exists public.payment_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.payment_orders (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  product_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  line_total numeric(12, 2) not null check (line_total >= 0)
);

alter table public.payment_orders enable row level security;
alter table public.payment_order_items enable row level security;
revoke all on public.payment_orders, public.payment_order_items from anon, authenticated;
grant select on public.payment_orders, public.payment_order_items to authenticated;

drop policy if exists "customers and admins can read payment orders" on public.payment_orders;
create policy "customers and admins can read payment orders"
  on public.payment_orders for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

drop policy if exists "customers and admins can read payment order items" on public.payment_order_items;
create policy "customers and admins can read payment order items"
  on public.payment_order_items for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.payment_orders
      where payment_orders.id = payment_order_items.order_id
        and payment_orders.user_id = (select auth.uid())
    )
  );

create or replace function public.submit_payment_order(
  customer_name text,
  customer_contact text,
  delivery_address text,
  bank_name text,
  bank_reference text,
  payment_date date,
  paid_amount numeric,
  proof_path text,
  items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_order_id uuid;
  item jsonb;
  product_record record;
  item_product_id uuid;
  item_quantity integer;
  order_total numeric(12, 2) := 0;
  item_count integer := 0;
begin
  if (select auth.uid()) is null then
    raise exception 'Debes iniciar sesión para enviar el pedido';
  end if;
  if public.is_employee() then
    raise exception 'Las cuentas de empleado solo pueden registrar ventas';
  end if;
  if char_length(trim(customer_name)) not between 1 and 120
    or char_length(trim(customer_contact)) not between 1 and 120
    or char_length(trim(delivery_address)) not between 1 and 500
    or char_length(trim(bank_name)) not between 2 and 100
    or char_length(trim(bank_reference)) not between 4 and 80
    or payment_date is null
    or paid_amount is null
    or paid_amount <= 0
    or proof_path is null
    or proof_path not like (auth.uid()::text || '/%')
    or not exists (
      select 1 from storage.objects
      where bucket_id = 'payment-proofs' and name = proof_path
    )
    or jsonb_typeof(items) is distinct from 'array' then
    raise exception 'Los datos del pedido o del pago no son válidos';
  end if;
  if jsonb_array_length(items) not between 1 and 20 then
    raise exception 'El pedido debe contener entre 1 y 20 productos';
  end if;

  insert into public.payment_orders (
    user_id, customer_name, customer_contact, delivery_address,
    bank_name, bank_reference, payment_date, amount, proof_path
  )
  values (
    auth.uid(), btrim(customer_name), btrim(customer_contact), btrim(delivery_address),
    btrim(bank_name), btrim(bank_reference), payment_date, paid_amount, proof_path
  )
  returning id into new_order_id;

  for item in select value from jsonb_array_elements(items)
  loop
    item_product_id := (item ->> 'product_id')::uuid;
    item_quantity := (item ->> 'quantity')::integer;
    if item_quantity is null or item_quantity < 1 then
      raise exception 'La cantidad de cada producto debe ser mayor que cero';
    end if;
    if exists (
      select 1 from public.payment_order_items
      where order_id = new_order_id and product_id = item_product_id
    ) then
      raise exception 'No repitas un producto en el mismo pedido';
    end if;

    select id, name, price, stock
    into product_record
    from public.products
    where id = item_product_id;
    if not found then
      raise exception 'Uno de los productos ya no está disponible';
    end if;
    if product_record.stock < item_quantity then
      raise exception 'Stock insuficiente para %', product_record.name;
    end if;

    insert into public.payment_order_items (
      order_id, product_id, product_name, quantity, unit_price, line_total
    )
    values (
      new_order_id, product_record.id, product_record.name, item_quantity,
      product_record.price, round(product_record.price * item_quantity, 2)
    );
    order_total := order_total + round(product_record.price * item_quantity, 2);
    item_count := item_count + 1;
    if item_count > 20 then
      raise exception 'El pedido supera el máximo de 20 productos';
    end if;
  end loop;

  if round(paid_amount, 2) <> round(order_total, 2) then
    raise exception 'El monto pagado no coincide con el total del pedido';
  end if;
  return new_order_id;
end;
$$;

create or replace function public.review_payment_order(
  order_id uuid,
  decision text,
  notes text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  order_record record;
  item_record record;
begin
  if not public.is_admin() then
    raise exception 'Solo un administrador puede validar los pagos';
  end if;
  if decision not in ('approved', 'rejected') then
    raise exception 'Decisión no válida';
  end if;

  select * into order_record
  from public.payment_orders
  where id = order_id
  for update;
  if not found or order_record.status <> 'pending' then
    raise exception 'El pedido no existe o ya fue revisado';
  end if;

  if decision = 'approved' then
    for item_record in
      select product_id, product_name, quantity, unit_price
      from public.payment_order_items
      where payment_order_items.order_id = review_payment_order.order_id
    loop
      perform public.register_sale(
        item_record.product_id,
        order_record.customer_name,
        order_record.customer_contact,
        item_record.quantity,
        item_record.unit_price,
        'sold',
        order_record.payment_date,
        'web',
        'Pedido web ' || order_record.id::text || '; referencia ' || order_record.bank_reference
      );
    end loop;
  end if;

  update public.payment_orders
  set status = decision,
      admin_notes = nullif(btrim(notes), ''),
      reviewed_by = auth.uid(),
      reviewed_at = now()
  where id = order_record.id;
end;
$$;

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
  if not (public.is_admin() or public.is_employee()) then
    raise exception 'Solo el administrador o un empleado autorizado puede registrar ventas';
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

  select id, name, cost, price, stock
  into product_record
  from public.products
  where id = sale_product_id
  for update;
  if not found then
    raise exception 'El producto no existe';
  end if;
  if product_record.stock < sale_quantity then
    raise exception 'Stock insuficiente';
  end if;
  if public.is_employee() then
    sale_unit_price := product_record.price;
    sale_status := 'sold';
    sale_date := current_date;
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

  update public.products
  set stock = stock - sale_quantity
  where id = product_record.id;
  return new_sale_id;
end;
$$;

revoke all on function public.submit_payment_order(text, text, text, text, text, date, numeric, text, jsonb) from public, anon;
revoke all on function public.review_payment_order(uuid, text, text) from public, anon;
revoke all on function public.register_sale(uuid, text, text, integer, numeric, text, date, text, text) from public, anon;
grant execute on function public.submit_payment_order(text, text, text, text, text, date, numeric, text, jsonb) to authenticated;
grant execute on function public.review_payment_order(uuid, text, text) to authenticated;
grant execute on function public.register_sale(uuid, text, text, integer, numeric, text, date, text, text) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('payment-proofs', 'payment-proofs', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('customer-documents', 'customer-documents', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "users upload their payment proofs" on storage.objects;
create policy "users upload their payment proofs"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'payment-proofs'
    and not public.is_employee()
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "users and admins read payment proofs" on storage.objects;
create policy "users and admins read payment proofs"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'payment-proofs'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or public.is_admin()
    )
  );

drop policy if exists "users can remove their unused payment proofs" on storage.objects;
create policy "users can remove their unused payment proofs"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'payment-proofs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and not exists (
      select 1 from public.payment_orders
      where payment_orders.proof_path = storage.objects.name
    )
  );

drop policy if exists "users upload their documents" on storage.objects;
create policy "users upload their documents"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'customer-documents'
    and not public.is_employee()
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "users and admins read customer documents" on storage.objects;
create policy "users and admins read customer documents"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'customer-documents'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or public.is_admin()
    )
  );

drop policy if exists "users manage their own documents" on storage.objects;
create policy "users manage their own documents"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'customer-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- Para dar de alta a un empleado (tras crear su cuenta de Auth):
-- update public.profiles set role = 'employee' where user_id = 'UUID_DEL_EMPLEADO';
