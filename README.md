# Server Template Node.js

Plantilla base para construir nuevas APIs con Node.js, Express, MongoDB y
Mongoose. El proyecto contiene una arquitectura transversal lista para
reutilizar: autenticación, usuarios, autorización, validación, respuestas
consistentes, logging, documentación OpenAPI, uploads, notificaciones y SMS.

La plantilla no contiene módulos de negocio. Un nuevo proyecto puede agregar
sus propios modelos, controladores, validadores y rutas sin modificar el núcleo
de autenticación.

## Requisitos

- Node.js 20 o 22 LTS.
- npm.
- MongoDB accesible desde `DB_ATLAS`.
- Credenciales de Azure, Firebase o SMS únicamente si se utilizarán esas
  integraciones.

## Instalación y ejecución

```bash
npm install
cp .env.example .env
npm run dev
```

Para producción:

```bash
npm start
```

### Ejecutar y depurar desde VS Code

El template incluye [`.vscode/launch.json`](./.vscode/launch.json) con dos
configuraciones:

- **Debug Dev**: ejecuta `index.js` con `NODE_ENV=development`.
- **Debug Production**: ejecuta `index.js` con `NODE_ENV=production`.

Ambas configuraciones cargan automáticamente `.env`, usan el directorio raíz
del workspace y permiten colocar breakpoints directamente en controladores,
servicios, middlewares y modelos.

Para utilizarlas:

1. Abre el proyecto en VS Code.
2. Crea `.env` a partir de `.env.example`.
3. Abre **Run and Debug** (`Ctrl+Shift+D` en Windows/Linux o
   `Cmd+Shift+D` en macOS).
4. Selecciona **Debug Dev** o **Debug Production**.
5. Presiona `F5` o el botón de inicio.

También se incluyen tareas en [`.vscode/tasks.json`](./.vscode/tasks.json):

| Tarea | Comando | Uso |
|---|---|---|
| `npm: dev` | `npm run dev` | Desarrollo con Nodemon. |
| `npm: start` | `npm start` | Arranque de producción. |
| `npm: production` | `npm run production` | Arranque explícito con `NODE_ENV=production`. |

Las tareas se ejecutan desde **Terminal > Run Task**. Para depurar se
recomienda usar las configuraciones de **Run and Debug**, ya que conservan los
breakpoints y el inspector de Node.js.

Scripts disponibles:

| Script | Descripción |
|---|---|
| `npm run dev` | Arranca con Nodemon y `NODE_ENV=development`. |
| `npm start` | Arranca en modo producción. |
| `npm test` | Placeholder para agregar pruebas del proyecto derivado. |

## Variables de entorno

Las variables están enumeradas en [.env.example](./.env.example).

### Servidor y base de datos

| Variable | Requerida | Descripción |
|---|---:|---|
| `PORT` | No | Puerto HTTP; por defecto `3000`. |
| `API_VERSION` | No | Versión del prefijo API; por defecto `v1`. |
| `NODE_ENV` | Sí | `development` habilita errores detallados. |
| `DB_ATLAS` | Sí | URI de conexión a MongoDB. |

### JWT y sesiones

| Variable | Requerida | Descripción |
|---|---:|---|
| `JWT_KEY` | Sí | Secreto para access tokens. |
| `JWT_REFRESH_SECRET` | Sí | Secreto para refresh tokens. |
| `JWT_ISSUER` | Sí | Emisor incluido y validado en los tokens. |
| `JWT_AUDIENCE` | Sí | Audience en formato JSON, por ejemplo `["template.server.mx"]`. |

Los access tokens duran 15 minutos. Los refresh tokens duran 30 días y se
guardan en MongoDB únicamente mediante un hash del identificador del token.

### Integraciones opcionales

| Variable | Uso |
|---|---|
| `AZURE_STORAGE_CONNECTION_STRING` | Upload y eliminación de archivos en Azure Blob Storage. |
| `AZURE_STORAGE_CONTAINER_NAME` | Contenedor de Azure Blob Storage. |
| `FIREBASE_KEY_B64` | Credencial JSON de Firebase Admin codificada en Base64. |
| `LABS_MOBILE_*` | Servicio externo utilizado por las rutas SMS. |
| `FRONTEND_URL` | Origen adicional permitido por CORS. |
| `SWAGGER_ENABLED` | Usa `true` para publicar `/api-docs` y `/api-docs.json`. |
| `DD_API_KEY` | Opcional; habilita el transporte de logs hacia Datadog. |
| `DD_SITE` | Sitio de Datadog; por defecto `us5.datadoghq.com`. |
| `DD_SERVICE` | Nombre del servicio en Datadog. |
| `DD_ENV` | Entorno reportado a Datadog. |
| `DD_VERSION` | Versión reportada a Datadog. |

Azure y Firebase se inicializan bajo demanda. El servidor puede iniciar sin
esas credenciales; la operación que requiera una integración devolverá un
error explícito si no está configurada.

## Arquitectura

```text
app.js
└── middlewares globales
    ├── requestLogger / responseHandler
    ├── CORS, compresión, body parsing y logging
    ├── Passport JWT
    └── loadRoutes()
        ├── /api/{version}/auth
        ├── /api/{version}/users
        ├── /api/{version}/sms
        ├── /api/{version}/upload
        └── /api/{version}/notifications
```

Directorios importantes:

| Directorio | Responsabilidad |
|---|---|
| `src/config` | Passport, JWT, CORS, Multer, CASL, logger y OpenAPI. |
| `src/constants` | Roles, límites de rate limiting y constantes compartidas. |
| `src/controllers` | Casos de uso HTTP. |
| `src/database` | Conexión Mongoose. |
| `src/helpers` | JWT, logger y helpers reutilizables. |
| `src/middlewares` | Autenticación, permisos, validación, logging y respuestas. |
| `src/models` | Schemas Mongoose. |
| `src/routes` | Definición de endpoints. |
| `src/services` | Integraciones externas. |
| `src/utils` | Errores, respuestas, carga de modelos y utilidades. |
| `src/validators` | Schemas Joi organizados por recurso. |

`src/routeLoader.js` registra únicamente rutas genéricas. Los módulos de
negocio de un proyecto nuevo deben agregarse explícitamente a
`src/routes.js` y `src/routeLoader.js`.

## Prefijo de la API

El prefijo por defecto es:

```text
/api/v1
```

Si `API_VERSION=v2`, todas las rutas pasan a `/api/v2`.

Endpoints de sistema:

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/healthz` | Estado del proceso y conexión MongoDB. |
| `GET` | `/` | Información básica del servicio. |
| `GET` | `/api-docs` | Interfaz Swagger. |
| `GET` | `/api-docs.json` | Especificación OpenAPI en JSON. |

## Contrato de respuestas

Todas las respuestas normales deben utilizar `res.sendResponse`:

```js
res.sendResponse(message, statusCode, data, pagination);
```

Parámetros:

| Parámetro | Tipo | Descripción |
|---|---|---|
| `message` | `string` | Mensaje funcional para el cliente. |
| `statusCode` | `number` | Código HTTP, por ejemplo `200`, `201` o `404`. |
| `data` | `any` | Payload opcional. Los arrays se convierten a `{ count, rows }`. |
| `pagination` | `object` | Metadatos opcionales de paginación. |

Ejemplo:

```js
return res.sendResponse('User retrieved successfully', 200, user);
```

Respuesta de objeto:

```json
{
  "status": "SUCCESS",
  "statusCode": 200,
  "message": "User retrieved successfully",
  "meta": {
    "version": "1.0.0",
    "language": "es"
  },
  "timestamp": "2026-01-01T00:00:00.000Z",
  "data": {
    "id": "65f...",
    "name": "Ada Lovelace"
  }
}
```

Respuesta de lista:

```json
{
  "status": "SUCCESS",
  "statusCode": 200,
  "message": "List of users",
  "meta": {
    "version": "1.0.0",
    "language": "es"
  },
  "timestamp": "2026-01-01T00:00:00.000Z",
  "data": {
    "count": 2,
    "rows": []
  }
}
```

`RequestUtil.prepareResponse` y
`RequestUtil.prepareListFromQueryResponse` están disponibles para servicios o
controladores que necesiten construir la respuesta antes de enviarla.

## Errores

Los errores pasan por `src/controllers/errorController.js`. El flujo:

1. `catchAsync` envía excepciones asíncronas al middleware de errores.
2. Se normalizan errores de Mongoose (`CastError`, duplicados y validación).
3. Se convierten errores JWT en `401`.
4. En desarrollo se incluye información de depuración.
5. En producción se ocultan detalles internos y se registra el error.

Formato general de error de API:

```json
{
  "status": "error",
  "code": "INTERNAL_SERVER_ERROR",
  "message": "Something went wrong. Please try again later."
}
```

Los errores de validación Joi se responden con `400` y el detalle del primer
campo inválido. Las respuestas de rate limiting utilizan `429` y pueden incluir
`Retry-After`.

## Autenticación y sesiones

El header requerido para endpoints protegidos es:

```http
Authorization: Bearer <access-token>
```

Passport valida el token, obtiene el usuario por `sub` y lo deja disponible en
`req.user`. No se utilizan sesiones de Passport en memoria.

### Crear usuario

```http
POST /api/v1/auth/createUser
Content-Type: application/json
```

Campos:

```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "phone": "5512345678",
  "password": "Password123"
}
```

El correo se normaliza a minúsculas, se valida la unicidad de correo y
teléfono, se cifra la contraseña con bcrypt y se asigna el rol inicial
`user`.

### Login

```http
POST /api/v1/auth/login
Content-Type: application/json
```

Se acepta `identifier` con correo o teléfono. `email` se mantiene como alias:

```json
{
  "identifier": "ada@example.com",
  "password": "Password123"
}
```

Respuesta exitosa:

```json
{
  "status": "SUCCESS",
  "statusCode": 200,
  "message": "Login successful",
  "data": {
    "accessToken": "<jwt>",
    "refreshToken": "<refresh-token>",
    "user": {}
  }
}
```

Protecciones aplicadas:

- Rate limit de 5 intentos por ventana de 10 minutos.
- Límite adicional por identificador de 5 intentos por 10 minutos.
- Validación de correo o teléfono antes de consultar la base de datos.
- Registro de dispositivo, user-agent, IP y familia de sesión.
- Máximo de 5 sesiones activas por usuario; se revoca la más antigua.

### Renovar token

```http
POST /api/v1/auth/refreshToken
Content-Type: application/json

{
  "refreshToken": "<refresh-token>"
}
```

El refresh token se rota: el anterior queda revocado y se emite uno nuevo
perteneciente a la misma familia. La ruta tiene un límite de 20 solicitudes por
minuto.

### Cerrar sesión

```http
POST /api/v1/auth/logout
Content-Type: application/json

{
  "refreshToken": "<refresh-token>"
}
```

Revoca la sesión indicada. Si se detecta reutilización de un token revocado, se
revoca toda su familia.

## Perfil y usuario actual

Todas estas rutas requieren `Bearer JWT`.

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/v1/auth/me` | Obtiene el usuario actual y sus permisos. |
| `PATCH` | `/api/v1/auth/me` | Actualiza perfil. |
| `PATCH` | `/api/v1/auth/me/profile` | Alias para actualizar perfil. |
| `PATCH` | `/api/v1/auth/me/password` | Cambia la contraseña. |
| `POST` | `/api/v1/auth/me/avatar` | Sube avatar `multipart/form-data`, campo `avatar`. |
| `DELETE` | `/api/v1/auth/me/avatar` | Elimina el avatar actual. |
| `POST` | `/api/v1/auth/api-keys` | Crea una API key asociada al usuario. |

Perfil:

```json
{
  "name": "Ada",
  "apellidos": "Lovelace",
  "phone": "5512345678",
  "email": "ada@example.com"
}
```

Cambio de contraseña:

```json
{
  "currentPassword": "Password123",
  "newPassword": "NewPassword123",
  "confirmPassword": "NewPassword123"
}
```

También se aceptan los nombres `current_password`, `new_password` y
`confirm_password`. El avatar acepta JPG o PNG, con un límite de 5 MB.

## Administración de usuarios

Base: `/api/v1/users`. Requiere JWT y permiso `read` sobre `all`.

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/v1/users` | Lista usuarios. |
| `POST` | `/api/v1/users` | Crea un usuario administrativo. |
| `GET` | `/api/v1/users/:id` | Obtiene un usuario por ObjectId. |
| `PATCH` | `/api/v1/users/:id` | Actualiza campos permitidos. |
| `DELETE` | `/api/v1/users/:id` | Elimina un usuario. |

El alta administrativa acepta `name`, `apellidos`, `email`, `phone`, `password`,
`position`, `role` y un arreglo opcional de IDs de `permissions`.

## Autorización con CASL

`checkPermissions(action, subject)` evalúa el usuario autenticado:

```js
router.get(
  '/',
  checkPermissions('read', 'all'),
  controller.list
);
```

La configuración base permite:

- Rol `ADMIN`: `manage` sobre `all`.
- Otros usuarios: `read` sobre `all`.

Para un proyecto nuevo, modifica
[`src/config/caslConfig.js`](./src/config/caslConfig.js) y agrega reglas por
acción y recurso. No expongas las reglas internas en respuestas de producción.

## Rutas SMS

Base: `/api/v1/sms`. Todas requieren JWT.

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/sendSingleSmsTest` | Envía un SMS de prueba. |
| `GET` | `/balance` | Consulta saldo del proveedor. |
| `GET` | `/otp/sendOtp/:phone_number/:sender` | Envía un OTP. |
| `GET` | `/otp/resendOtp/:phone_number` | Reenvía un OTP. |
| `GET` | `/otp/validateCode/:phone_number/:code` | Valida un código. |
| `GET` | `/otp/checkCode/:phone_number` | Consulta el estado del código. |
| `GET` | `/otp/getEnvList/:phone_number` | Lista intentos/entornos del teléfono. |

Para `sendSingleSmsTest`:

```json
{
  "msisdn": "5215512345678",
  "msg": "Mensaje de prueba con al menos 10 caracteres"
}
```

## Uploads y documentos

Base: `/api/v1/upload`. Requiere JWT y permiso `read/all`.

| Método | Ruta | Formato | Descripción |
|---|---|---|---|
| `POST` | `/testUpload` | `multipart/form-data`, campo `invoice` | Procesa un documento de prueba. |

Multer utiliza memoria, acepta JPG, PNG y PDF, y limita cada archivo a 5 MB.
El servicio Azure puede subir buffers, eliminar blobs y procesar documentos
cuando las variables correspondientes están configuradas.

## Notificaciones Firebase

Base: `/api/v1/notifications`. Requiere JWT y permiso `read/all`.

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/` | Envía una notificación al FCM token del usuario actual. |
| `POST` | `/updateFcmToken` | Guarda el token FCM del usuario actual. |

Enviar notificación:

```json
{
  "title": "Aviso",
  "message": "Mensaje con al menos cinco caracteres"
}
```

Actualizar token:

```json
{
  "fcmToken": "<token-firebase>"
}
```

El token FCM debe tener entre 140 y 255 caracteres.

## CORS, seguridad y logging

- CORS permite solicitudes sin `Origin` para health checks, `curl` y clientes
  nativos.
- Se permiten `http://localhost:9090`, `http://localhost:8080` y
  `FRONTEND_URL`.
- Las solicitudes llevan `requestId`, IP del cliente y user-agent.
- Winston registra solicitudes y respuestas, incluyendo duración y código HTTP.
- `dd-trace` instrumenta el proceso y habilita métricas/runtime y correlación
  de logs cuando se configura Datadog.
- Morgan se habilita fuera de producción para una salida legible durante el
  desarrollo.
- Las contraseñas nunca se serializan en `User.toJSON()`.
- Los refresh tokens nunca se guardan en texto plano.

## Modelos base

- `users`: identidad, credenciales cifradas, rol, permisos, avatar, FCM token y
  estado online.
- `refresh_tokens`: familias, hashes, expiración, revocación y metadatos del
  dispositivo.
- `api_keys`: API keys asociadas a usuarios.
- `login_attempts`: control de intentos de login por identificador.
- `permissions`: permisos referenciables desde usuarios.

## Crear un nuevo módulo

1. Crea el modelo en `src/models`.
2. Crea validadores Joi en `src/validators/<modulo>`.
3. Implementa el controlador con `catchAsync`.
4. Utiliza `res.sendResponse` para respuestas exitosas.
5. Protege rutas con Passport y `checkPermissions`.
6. Valida ObjectIds con `validateMongoId`.
7. Crea el router en `src/routes`.
8. Agrega el prefijo en `src/routes.js`.
9. Registra el router en `src/routeLoader.js`.
10. Añade la documentación OpenAPI correspondiente.

Ejemplo de controlador:

```js
import catchAsync from '../utils/catchAsync.js';

const list = catchAsync(async (req, res) => {
  const rows = await Model.find();
  return res.sendResponse('Records retrieved successfully', 200, rows);
});

export default { list };
```

Ejemplo de router:

```js
import Router from 'express';
import passport from 'passport';
import checkPermissions from '../middlewares/checkPermissions.js';
import controller from '../controllers/exampleController.js';

const router = Router();

router.use(passport.authenticate('jwt', { session: false }));
router.get('/', checkPermissions('read', 'all'), controller.list);

export default router;
```

## Swagger/OpenAPI

Con `SWAGGER_ENABLED=true` y el servidor en ejecución:

- UI: `http://localhost:3000/api-docs`
- JSON: `http://localhost:3000/api-docs.json`

La especificación base se encuentra en
[`src/config/swagger.js`](./src/config/swagger.js). Cada módulo nuevo debe
agregar sus paths, parámetros, schemas y respuestas sin incluir información
específica de otro proyecto.

## Validación local

Antes de crear un proyecto derivado:

```bash
find src -type f -name '*.js' -print0 | xargs -0 -n1 node --check
git diff --check
```

Agrega pruebas de integración para login, refresh, logout, permisos y los
endpoints principales del módulo de negocio.
