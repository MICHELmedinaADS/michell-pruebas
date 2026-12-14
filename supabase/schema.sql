-- Ejecuta este archivo en el SQL Editor del proyecto Supabase.
-- Después de crear la cuenta de administrador, reemplaza el correo en la consulta final y ejecútala.

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 120),
  description text,
  price numeric(12, 2) not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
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

-- Crea primero al usuario desde Supabase Authentication y sustituye el correo aquí.
-- Ejecuta esta consulta en el SQL Editor; nunca la expongas en el navegador.
insert into public.admin_users (user_id)
select id from auth.users where email = 'TU_CORREO_DE_ADMIN'
on conflict (user_id) do nothing;
