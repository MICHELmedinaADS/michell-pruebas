# CCTVShop

Página estática de CCTVShop y panel privado de administración de productos.

## Configurar el administrador

1. Crea un proyecto en Supabase y abre **Authentication → Users**.
2. Crea manualmente tu usuario con tu correo y una contraseña fuerte. No guardes la contraseña en el repositorio.
3. En **SQL Editor**, abre `supabase/schema.sql`, reemplaza `TU_CORREO_DE_ADMIN` por el correo del usuario que acabas de crear y ejecuta el script. Esto crea las tablas y políticas RLS; solo el usuario añadido a `admin_users` podrá consultar o modificar productos.
4. Desactiva los registros públicos en Supabase solo si no aceptarás compradores nuevos. El catálogo permite crear cuentas de clientes mediante correo o proveedores OAuth.
5. En **Project Settings → API**, copia la URL del proyecto y la clave pública `anon`/publishable en `supabase-config.js`. Esa clave pública puede estar en el navegador; nunca uses ni publiques la clave `service_role` o una contraseña.
6. Publica el sitio y abre `https://TU-DOMINIO/admin.html`. Inicia sesión con la cuenta creada en el paso 2.

El panel permite agregar, editar y eliminar productos, precios y cantidades. El valor total del inventario se calcula como precio × cantidad. Los montos se muestran con dos decimales y sin moneda fijada. Antes de ejecutar la migración de comercio, el catálogo público no consulta la tabla de inventario.

Para habilitar el módulo lateral de postventa, ejecuta `supabase/product-inventory-migration.sql` en el SQL Editor de Supabase. El panel permite registrar ventas, descontar automáticamente el stock, cambiar el estado postventa y eliminar ventas restaurando el inventario.

El dashboard administrativo resume pedidos de `payment_orders` y ventas/clientes de `sales`; el filtro de fechas usa la fecha de creación del pedido y `sale_date` para ventas. La billetera se identifica como estimación de ingresos menos costos de ventas registradas, no como saldo contable: no existe una tabla de billetera en este esquema. El catálogo se puede imprimir o guardar como PDF desde el botón **Exportar catálogo a PDF**. Las secciones de integraciones externas y dispositivos confiables son puntos de extensión; no consultan ni simulan datos para los que todavía no existe una tabla o integración.

En **Megabodega**, el formulario de alta/edición se abre únicamente para una sesión con rol `admin`; el inventario, costos y márgenes permanecen en la vista administrativa. La tienda pública obtiene productos disponibles desde la vista RLS `products_catalog`, que expone solo campos del catálogo. Los enlaces **Comprar por WhatsApp** incluyen producto, cantidad, precio y total; el destino público se configura como `CCTVSHOP_WHATSAPP_PHONE` en `supabase-config.js` usando solo dígitos con código de país.

## Perfiles, empleados y pedidos web

Después de `schema.sql` y `product-inventory-migration.sql`, ejecuta `supabase/multi-user-commerce.sql`. Crea perfiles asociados a Supabase Auth, roles y buckets privados para documentos y comprobantes. El administrador conserva el control total de productos y ventas; los empleados solo registran ventas mediante la función segura `register_sale`. Para habilitar un empleado, crea su usuario en Authentication y ejecuta el `UPDATE public.profiles` comentado al final del script, sustituyendo el UUID.

En **Authentication → URL Configuration**, añade el dominio publicado y `http://localhost` a las URLs permitidas. Configura los proveedores Google y Facebook en Supabase y registra en cada proveedor la URL de callback que muestra su configuración de Supabase. El inicio de sesión OAuth del catálogo regresa a `index.html`; el del panel regresa a `admin.html`.

El catálogo público obtiene los productos disponibles desde una vista que no expone costos ni datos internos. Completa `CCTVSHOP_PAYMENT_DETAILS` en `supabase-config.js` con los datos públicos de recepción antes de habilitar los pagos móviles. El comprador debe iniciar sesión, seleccionar productos, completar los datos de entrega y reportar banco, referencia, fecha, monto e imagen del comprobante. El pedido queda pendiente; al aprobarlo en el panel se registra la venta y se descuenta el inventario. No se procesa el pago automáticamente. La documentación de perfil es opcional, privada y admite PDF/JPG/PNG/WebP hasta 10 MB; los comprobantes admiten JPG/PNG/WebP hasta 5 MB.
