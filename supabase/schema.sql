-- Esquema inicial del proyecto. Ejecuta este archivo en el SQL Editor de Supabase.
-- Después de crear el usuario administrador, reemplaza el correo al final y vuelve a ejecutar esa consulta.

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 120),
  description text,
  cost numeric(12, 2) not null default 0 check (cost >= 0),
  price numeric(12, 2) not null check (price >= cost),
  stock integer not null default 0 check (stock >= 0),
  category text not null default 'resale' check (category in ('resale', 'professional_services', 'security', 'ecommerce_mentoring', 'other')),
  category_other text,
  image_url text,
  image_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_other_category_check check (
    (category = 'other' and category_other is not null and char_length(trim(category_other)) between 1 and 80)
    or (category <> 'other' and category_other is null)
  )
);

alter table public.admin_users enable row level security;
alter table public.products enable row level security;

revoke all on public.admin_users from anon, authenticated;
revoke all on public.products from anon, authenticated;
grant select on public.admin_users to authenticated;
grant select, insert, update, delete on public.products to authenticated;

drop policy if exists "admins can read their own authorization" on public.admin_users;
create policy "admins can read their own authorization"
  on public.admin_users for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "admins can manage products" on public.products;
create policy "admins can manage products"
  on public.products for all to authenticated
  using (
    exists (
      select 1 from public.admin_users
      where admin_users.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.admin_users
      where admin_users.user_id = (select auth.uid())
    )
  );

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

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

-- Crea primero la cuenta en Supabase Authentication y sustituye el correo aquí.
-- Ejecuta solo esta consulta para autorizar al administrador.
insert into public.admin_users (user_id)
select id from auth.users where email = 'TU_CORREO_DE_ADMIN'
on conflict (user_id) do nothing;
