# CCTVShop

Página estática de CCTVShop y panel privado de administración de productos.

## Configurar el administrador

1. Crea un proyecto en Supabase y abre **Authentication → Users**.
2. Crea manualmente tu usuario con tu correo y una contraseña fuerte. No guardes la contraseña en el repositorio.
3. En **SQL Editor**, abre `supabase/schema.sql`, reemplaza `TU_CORREO_DE_ADMIN` por el correo del usuario que acabas de crear y ejecuta el script. Esto crea las tablas y políticas RLS; solo el usuario añadido a `admin_users` podrá consultar o modificar productos.
4. Desactiva los registros públicos en la configuración de autenticación de Supabase para que no se creen cuentas innecesarias.
5. En **Project Settings → API**, copia la URL del proyecto y la clave pública `anon`/publishable en `supabase-config.js`. Esa clave pública puede estar en el navegador; nunca uses ni publiques la clave `service_role` o una contraseña.
6. Publica el sitio y abre `https://TU-DOMINIO/admin.html`. Inicia sesión con la cuenta creada en el paso 2.

El panel permite agregar, editar y eliminar productos, precios y cantidades. El valor total del inventario se calcula como precio × cantidad. Los montos se muestran con dos decimales y sin moneda fijada. La página pública actual permanece igual; los datos del catálogo no se publican en ella.

Para habilitar el módulo lateral de postventa, ejecuta `supabase/product-inventory-migration.sql` en el SQL Editor de Supabase. El panel permite registrar ventas, descontar automáticamente el stock, cambiar el estado postventa y eliminar ventas restaurando el inventario.
