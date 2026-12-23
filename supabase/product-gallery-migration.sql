-- Migración opcional y compatible hacia atrás para galería de imágenes múltiples en Megabodega.
-- Ejecútala en el SQL Editor de Supabase después de schema.sql y multi-user-commerce.sql.

alter table public.products
  add column if not exists gallery_urls text[] not null default '{}'::text[],
  add column if not exists gallery_paths text[] not null default '{}'::text[];

-- Actualiza la vista pública manteniendo ocultos cost, image_path y gallery_paths.
create or replace view public.products_catalog
with (security_barrier = true)
as
select
  id,
  name,
  description,
  price,
  stock,
  category,
  category_other,
  image_url,
  gallery_urls
from public.products;

revoke all on public.products_catalog from public;
grant select on public.products_catalog to anon, authenticated;
