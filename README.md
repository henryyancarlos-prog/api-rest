# API REST — Sistema de Reservaciones de Restaurante

API REST para gestión de mesas y reservaciones de un restaurante, con autenticación JWT, encriptación de contraseñas con bcrypt y control de acceso basado en roles (Cliente / Admin).

## 🚀 Tecnologías

- **Node.js** + **Express**
- **Prisma ORM**
- **PostgreSQL** (ajustar si usas otro motor)
- **JWT** (`jsonwebtoken`) para autenticación
- **bcryptjs** para encriptación de contraseñas
- **Zod** para validación de datos

## 📋 Requisitos previos

- Node.js v18 o superior
- Una base de datos PostgreSQL (local o en la nube)
- pnpm (`npm install -g pnpm` si no lo tienes instalado)

## 🔧 Instalación

1. **Clonar el repositorio**
   ```bash
   git clone <url-del-repositorio>
   cd <nombre-del-proyecto>
   ```

2. **Instalar dependencias**
   ```bash
   pnpm install
   ```

3. **Configurar variables de entorno**

   Copia el archivo de ejemplo y complétalo con tus propios valores:
   ```bash
   cp .env.example .env
   ```

   Variables requeridas:
   ```env
   PORT=8000
   DATABASE_URL="postgresql://usuario:password@localhost:5432/nombre_db"
   JWT_SECRET="tu_clave_secreta_super_segura"
   ```

4. **Ejecutar migraciones de Prisma**
   ```bash
   pnpm prisma migrate dev
   ```

5. **Cargar datos de prueba (seed)**
   ```bash
   pnpm prisma db seed
   ```
   Esto crea un usuario ADMIN (`admin@restaurante.com` / `admin123`), un usuario CLIENTE (`cliente@example.com` / `cliente123`), 5 mesas y 1 reservación de ejemplo.

6. **Iniciar el servidor**
   ```bash
   pnpm dev
   ```
   El servidor arranca desde `src/index.js` (con recarga automática vía nodemon).

   El servidor quedará corriendo en `http://localhost:8000`

## 🔑 Autenticación

La API usa **JWT (JSON Web Tokens)**. Para acceder a rutas protegidas:

1. Regístrate en `POST /api/auth/register`
2. Inicia sesión en `POST /api/auth/login` para obtener un token
3. Incluye el token en el header de las siguientes peticiones:
   ```
   Authorization: Bearer <tu_token>
   ```

Los usuarios se crean por defecto con rol `CLIENTE`. Para pruebas con rol `ADMIN`, edita manualmente el campo `role` de un usuario en la base de datos.

## 📚 Endpoints

### Autenticación — `/api/auth`

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|--------|
| POST | `/api/auth/register` | Registro de nuevo usuario | Público |
| POST | `/api/auth/login` | Login — devuelve JWT firmado | Público |
| GET | `/api/auth/perfil` | Datos del usuario autenticado | Cliente |

### Mesas — `/api/mesas`

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|--------|
| GET | `/api/mesas` | Listar mesas (filtro por disponibilidad) | Público |
| GET | `/api/mesas/:id` | Detalle de una mesa | Público |
| POST | `/api/mesas` | Crear nueva mesa | Admin |
| PUT | `/api/mesas/:id` | Actualizar datos de mesa | Admin |
| DELETE | `/api/mesas/:id` | Desactivar mesa (soft delete) | Admin |

### Reservaciones — `/api/reservaciones`

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|--------|
| POST | `/api/reservaciones` | Crear reservación (valida disponibilidad) | Cliente |
| GET | `/api/reservaciones/mis` | Mis reservaciones (usuario actual) | Cliente |
| GET | `/api/reservaciones` | Todas las reservaciones (con filtros) | Admin |
| PUT | `/api/reservaciones/:id/estado` | Cambiar estado de reservación | Admin |
| DELETE | `/api/reservaciones/:id` | Cancelar propia reservación | Cliente |

## 🧪 Ejemplos de uso

### Registro
```bash
POST /api/auth/register
Content-Type: application/json

{
  "firstname": "Juan",
  "lastname": "Pérez",
  "email": "juan@example.com",
  "password": "MiPassword123"
}
```

### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "juan@example.com",
  "password": "MiPassword123"
}
```

Respuesta:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Crear reservación (requiere token)
```bash
POST /api/reservaciones
Authorization: Bearer <token>
Content-Type: application/json

{
  "mesaId": 1,
  "fecha": "2026-07-20T00:00:00.000Z",
  "hora": "20:00",
  "comensales": 2
}
```

## 🔒 Roles y permisos

| Rol | Descripción |
|-----|-------------|
| `CLIENTE` | Rol por defecto al registrarse. Puede crear/ver/cancelar sus propias reservaciones. |
| `ADMIN` | Puede gestionar mesas y ver/modificar todas las reservaciones. |

## 📁 Estructura del proyecto

```
├── src/
│   ├── controller/
│   │   └── restaurant.controller.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   └── restaurant.routes.js
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   ├── apikey.middleware.js
│   │   ├── role.middleware.js
│   │   └── error.middleware.js
│   ├── lib/
│   │   └── prisma.js
│   └── index.js
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.js
├── database/
│   └── schema.sql
├── .env.example
├── package.json
└── README.md
```

## 🌐 API en producción

URL base: `<pegar aquí la URL de despliegue, ej: https://tu-api.railway.app>`

## 📝 Notas

- Todas las contraseñas se almacenan encriptadas con **bcrypt** (12 salt rounds).
- Los tokens JWT expiran en **8 horas**.
- Las mesas usan **soft delete**: al "eliminarlas" solo se marca su estado como `INACTIVA`, no se borran de la base de datos.
