# Point of Sale API

API REST para administrar las operaciones de un punto de venta. Está construida
con Node.js, Express y MongoDB/Mongoose, y ofrece autenticación JWT y módulos
para catálogo, inventario, clientes, órdenes, ventas, caja, mesas y pagos.

## Funcionalidades

- Registro e inicio de sesión de usuarios con correo o teléfono.
- Access tokens y refresh tokens rotativos, cierre de sesión y administración
  de sesiones.
- Perfil del usuario, cambio de contraseña y creación de API keys.
- Administración de usuarios y permisos por rol.
- Categorías y productos, incluyendo consulta de productos con bajo inventario.
- Ajustes y consulta del historial de inventario.
- Clientes con búsqueda, paginación, historial de órdenes y puntos de lealtad.
- Órdenes para consumo en mesa o para llevar, seguimiento de preparación y pago.
- Pagos con métodos configurables o con terminal Mercado Pago Point.
- Registro de ventas con descuento, impuestos, movimiento de inventario y
  registro en caja.
- Apertura, movimientos y cierre de caja.
- Administración de zonas y mesas.
- Resumen de ventas pagadas y configuración de puntos de lealtad.
- Envío de SMS/OTP y notificaciones push mediante Firebase Cloud Messaging.
- Webhook de Mercado Pago Point, endpoint de salud y documentación OpenAPI
  opcional.

## Requisitos

- Node.js 20 o 22 LTS y npm.
- MongoDB accesible desde la aplicación.
- Credenciales JWT para firmar tokens.
- Credenciales de Mercado Pago Point, Firebase o el proveedor SMS solo si se
  utilizarán esas integraciones.

## Instalación y ejecución

```bash
npm install
cp .env.example .env
```

Configura en `.env` las credenciales y la conexión a MongoDB antes de iniciar:

```bash
npm run dev
```

Para producción:

```bash
npm start
```

Scripts disponibles:

| Comando | Descripción |
|---|---|
| `npm run dev` | Ejecuta `index.js` con Nodemon en modo desarrollo. |
| `npm start` | Ejecuta la aplicación en modo producción. |
| `npm run production` | Equivalente al arranque de producción. |
| `npm test` | No hay una suite de pruebas configurada todavía. |

## Configuración

Usa [.env.example](./.env.example) como referencia. No reutilices valores de
ejemplo ni subas secretos al repositorio.

| Variable | Uso |
|---|---|
| `PORT` | Puerto HTTP; por defecto `3000`. |
| `NODE_ENV` | Entorno de ejecución; usa `production` en producción. |
| `DB_ATLAS` | URI de conexión a MongoDB. |
| `JWT_KEY` | Secreto para access tokens. |
| `JWT_REFRESH_SECRET` | Secreto para refresh tokens. |
| `JWT_ISSUER` | Emisor de los tokens JWT. |
| `JWT_AUDIENCE` | Audiencia aceptada para los tokens JWT. |
| `SWAGGER_ENABLED` | Usa `true` para habilitar `/api-docs` y `/api-docs.json`. |
| `FRONTEND_URL` | Origen adicional para la configuración CORS. |
| `MERCADO_PAGO_API_URL` | URL base de Mercado Pago; por defecto usa la API oficial. |
| `MERCADO_PAGO_ACCESS_TOKEN` | Token de acceso de Mercado Pago Point. |
| `MERCADO_PAGO_POINT_TERMINAL_ID` | Identificador de la terminal Point. |
| `MERCADO_PAGO_POINT_PRINT_ON_TERMINAL` | Controla la impresión del comprobante en la terminal. |
| `MERCADO_PAGO_WEBHOOK_SECRET` | Secreto para validar la firma del webhook en producción. |
| `FIREBASE_KEY_B64` | Credencial JSON de Firebase Admin codificada en Base64. |
| `LABS_MOBILE_*` | Credenciales y configuración del proveedor SMS/OTP. |

Protege especialmente `DB_ATLAS`, `JWT_KEY`, `JWT_REFRESH_SECRET` y los tokens
de proveedores. Usa secretos distintos para cada entorno.

## API

Todas las rutas de negocio se montan bajo `/api` (sin segmento de versión).
Salvo registro, login, renovación/cierre de sesión y el webhook de Point, las
rutas requieren autenticación JWT y permiso de lectura.

Incluye el token en el encabezado:

```http
Authorization: Bearer <access-token>
```

Los endpoints de creación y actualización validan sus cuerpos de acuerdo con
el recurso. Los endpoints de lista que admiten paginación devuelven metadatos
de página junto con los resultados.

### Estado y documentación

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/` | Información básica del servicio y entorno. |
| `GET` | `/healthz` | Estado del proceso y conexión a MongoDB. |
| `GET` | `/api-docs` | Interfaz Swagger UI, si `SWAGGER_ENABLED=true`. |
| `GET` | `/api-docs.json` | Especificación OpenAPI, si `SWAGGER_ENABLED=true`. |

### Autenticación y perfil

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/api/auth/createUser` | Registra un usuario y devuelve un access token. |
| `POST` | `/api/auth/login` | Inicia sesión con `identifier` (correo o teléfono) y contraseña. |
| `POST` | `/api/auth/refreshToken` | Rota el refresh token y emite nuevos tokens. |
| `POST` | `/api/auth/logout` | Revoca la sesión asociada al refresh token. |
| `GET` | `/api/auth/me` | Obtiene el perfil y permisos del usuario actual. |
| `PATCH` | `/api/auth/me` | Actualiza nombre, apellidos, teléfono o correo. |
| `PATCH` | `/api/auth/me/profile` | Alias para actualizar el perfil. |
| `PATCH` | `/api/auth/me/password` | Cambia la contraseña validando la actual. |
| `POST` | `/api/auth/api-keys` | Genera una API key para el usuario autenticado. |

El inicio de sesión acepta un correo o un teléfono de 10 dígitos. Los access
tokens tienen una duración limitada; los refresh tokens se rotan y en la base
de datos se conserva su hash, no el token en texto plano. La aplicación limita
los intentos de inicio de sesión y el número de sesiones activas por usuario.

### Usuarios y permisos

Base: `/api/users`. Todas las rutas requieren JWT.

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/users` | Lista usuarios. |
| `POST` | `/api/users` | Crea un usuario. |
| `GET` | `/api/users/:id` | Obtiene un usuario por ID. |
| `PATCH` | `/api/users/:id` | Actualiza un usuario. |
| `DELETE` | `/api/users/:id` | Elimina un usuario. |

La autorización usa CASL: el rol `ADMIN` tiene permiso `manage` sobre todos los
recursos y los demás usuarios tienen permiso `read`.

### Categorías y productos

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/categories` | Lista categorías activas. |
| `GET` | `/api/categories/products` | Lista categorías con sus productos activos. |
| `POST` | `/api/categories` | Crea una categoría. |
| `GET` | `/api/categories/:id` | Obtiene una categoría. |
| `PATCH` | `/api/categories/:id` | Actualiza una categoría. |
| `DELETE` | `/api/categories/:id` | Desactiva una categoría. |
| `GET` | `/api/products` | Lista productos activos con su categoría. |
| `GET` | `/api/products/low-stock` | Lista productos cuyo stock es igual o menor al mínimo. |
| `POST` | `/api/products` | Crea un producto asociado a una categoría activa. |
| `GET` | `/api/products/:id` | Obtiene un producto. |
| `PATCH` | `/api/products/:id` | Actualiza un producto. |
| `DELETE` | `/api/products/:id` | Desactiva un producto. |

### Inventario

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/inventory/low-stock` | Lista productos con stock bajo. |
| `GET` | `/api/inventory/adjustments` | Consulta ajustes de stock; acepta el filtro `product`. |
| `POST` | `/api/inventory/adjustments` | Registra un ajuste de stock con producto, cantidad, tipo y motivo. |

El historial conserva el ajuste y el usuario que lo registró. Los tipos de
movimiento disponibles se validan en la solicitud; los ajustes no permiten
dejar el stock en negativo.

### Clientes y lealtad

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/clients` | Lista clientes; admite `search`, `page`, `limit`, `sortBy` y `sortOrder`. |
| `POST` | `/api/clients` | Crea un cliente y genera un código de cliente. |
| `GET` | `/api/clients/:id` | Obtiene un cliente activo. |
| `GET` | `/api/clients/:id/orders` | Lista órdenes del cliente y resume sus órdenes pagadas y gasto total. |
| `PATCH` | `/api/clients/:id` | Actualiza un cliente. |
| `DELETE` | `/api/clients/:id` | Desactiva un cliente sin borrarlo físicamente. |
| `GET` | `/api/settings/loyalty` | Consulta la tasa de acumulación de puntos. |
| `PATCH` | `/api/settings/loyalty` | Actualiza puntos otorgados por unidad monetaria. |

Los puntos se otorgan al completar el pago de una orden vinculada a un cliente.
Si el pago de Mercado Pago se reembolsa, los puntos asociados se revierten.

### Órdenes y mesas

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/orders` | Lista órdenes; admite filtros `status`, `paymentStatus`, `search` y paginación. |
| `POST` | `/api/orders` | Crea una orden con artículos, cliente opcional, descuento, impuesto y nota. |
| `GET` | `/api/orders/:id` | Obtiene una orden. |
| `PATCH` | `/api/orders/:id/status` | Actualiza el estado de preparación. |
| `POST` | `/api/orders/:id/payments` | Registra el pago con un método configurado. |
| `POST` | `/api/orders/:id/point-payment` | Inicia el pago de la orden en una terminal Mercado Pago Point. |
| `GET` | `/api/orders/:id/point-payment` | Consulta y sincroniza el estado del pago Point. |
| `DELETE` | `/api/orders/:id/point-payment` | Cancela el pago Point. |
| `POST` | `/api/orders/:id/point-payment/simulate` | Simula un resultado de pago Point; no está disponible en producción. |
| `GET` | `/api/tables/zones` | Lista zonas activas. |
| `POST` | `/api/tables/zones` | Crea una zona. |
| `PATCH` | `/api/tables/zones/:id` | Actualiza una zona. |
| `DELETE` | `/api/tables/zones/:id` | Desactiva una zona. |
| `GET` | `/api/tables` | Lista mesas activas con su zona. |
| `POST` | `/api/tables` | Crea una mesa. |
| `PATCH` | `/api/tables/:id` | Actualiza una mesa. |
| `DELETE` | `/api/tables/:id` | Desactiva una mesa. |

Los estados de preparación siguen estas transiciones:

```text
PENDING -> SENT_TO_KITCHEN -> PREPARING -> READY -> DELIVERED
     \              \             \
      +--------------+-------------+-> CANCELLED
```

El pago normal de una orden requiere que esta esté en estado `DELIVERED`, que
el método de pago esté activo y que el importe cubra el total.

### Métodos de pago y caja

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/payment-methods` | Lista métodos activos. |
| `POST` | `/api/payment-methods` | Crea un método de pago. |
| `PATCH` | `/api/payment-methods/:id` | Actualiza un método de pago. |
| `DELETE` | `/api/payment-methods/:id` | Desactiva un método de pago. |
| `GET` | `/api/cash-registers/current` | Consulta la caja abierta. |
| `POST` | `/api/cash-registers/open` | Abre la caja con un importe inicial. |
| `POST` | `/api/cash-registers/:id/movements` | Registra un movimiento de caja. |
| `POST` | `/api/cash-registers/:id/close` | Cierra la caja e informa el importe de cierre. |

Solo puede existir una caja abierta a la vez. Las ventas se asocian a la caja
abierta, cuando existe, y generan un movimiento de tipo `sale`.

### Ventas y reportes

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/sales` | Lista ventas; admite filtros `status`, `from` y `to`. |
| `POST` | `/api/sales` | Registra una venta con productos, cliente opcional, pago, descuento e impuesto. |
| `GET` | `/api/sales/:id` | Obtiene una venta. |
| `POST` | `/api/sales/:id/cancel` | Cancela una venta completada y devuelve sus unidades al inventario. |
| `GET` | `/api/reports/sales-summary` | Resume órdenes pagadas; admite fechas `from` y `to`. |

La creación de una venta verifica y descuenta el inventario dentro de una
transacción de MongoDB.

### Mercado Pago Point

Los pagos Point se inician desde una orden. Configura las variables
`MERCADO_PAGO_*` antes de usar la integración. Mercado Pago notifica cambios al
endpoint:

```text
POST /api/point/webhooks
```

En producción, la firma del webhook se valida con
`MERCADO_PAGO_WEBHOOK_SECRET`. El endpoint de simulación de pago está destinado
a desarrollo y pruebas, y se deshabilita en producción.

### SMS y notificaciones push

Ambos módulos requieren JWT.

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/api/sms/sendSingleSmsTest` | Envía un SMS de prueba. |
| `GET` | `/api/sms/balance` | Consulta el saldo del proveedor SMS. |
| `GET` | `/api/sms/otp/sendOtp/:phone_number/:sender` | Envía o reenvía un OTP. |
| `GET` | `/api/sms/otp/resendOtp/:phone_number` | Reenvía un OTP. |
| `GET` | `/api/sms/otp/validateCode/:phone_number/:code` | Valida un código OTP. |
| `GET` | `/api/sms/otp/checkCode/:phone_number` | Consulta el estado de un OTP. |
| `GET` | `/api/sms/otp/getEnvList/:phone_number` | Consulta los OTP del teléfono. |
| `POST` | `/api/notifications` | Envía una notificación al token FCM del usuario actual. |
| `POST` | `/api/notifications/updateFcmToken` | Guarda el token FCM del usuario actual. |

Configura las credenciales correspondientes antes de utilizar estos servicios.

## Respuestas y errores

Las respuestas exitosas usan un formato común con estado, código HTTP, mensaje
y datos. En respuestas de lista se incluyen los resultados y, cuando aplica,
metadatos de paginación. Los errores se procesan mediante el middleware global
de errores; los datos de depuración dependen del entorno.

## Colección de Postman

Importa
[`postman/point-of-sale-api.postman_collection.json`](./postman/point-of-sale-api.postman_collection.json)
en Postman. La colección usa `baseUrl` (por defecto `http://localhost:3000/api`)
y guarda automáticamente el token tras ejecutar `Auth > Login`.

Para probar el flujo de órdenes, configura los IDs necesarios en las variables
de colección (`categoryId`, `productId`, `paymentMethodId` y `clientId`) o
créelos primero con las solicitudes incluidas. La colección cubre los flujos
principales de autenticación, categorías, productos, inventario, clientes,
órdenes, pagos y caja; las demás rutas se describen en este README.

## Tecnologías

- Node.js y Express.
- MongoDB y Mongoose.
- Passport JWT, JSON Web Tokens y bcrypt.
- Joi y express-validator para validación.
- CASL para autorización.
- Socket.IO para conexiones en tiempo real.
- Winston y Morgan para logging.
- Swagger UI/OpenAPI, opcional.
- Integraciones opcionales con Mercado Pago Point, Firebase Cloud Messaging
  y el proveedor SMS configurado.
