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
