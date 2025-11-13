# MakerBook Backend API

API REST para el sistema MakerBook - Editor de historias interactivas con Realidad Aumentada.

## Stack Tecnológico

- **Node.js** + **TypeScript**
- **Express** - Web framework
- **PostgreSQL** - Base de datos relacional
- **JWT** - Autenticación
- **AWS S3** - Almacenamiento de assets
- **Multer** - Upload de archivos
- **Helmet** - Seguridad HTTP
- **Bcrypt** - Hash de contraseñas

## Instalación

```bash
# Instalar dependencias
npm install

# Copiar variables de entorno
cp .env.example .env

# Editar .env con tus credenciales
```

## Configuración de Base de Datos

```bash
# Crear base de datos PostgreSQL
createdb makerbook

# Ejecutar migraciones
npm run migrate
```

## Desarrollo

```bash
# Modo desarrollo con hot-reload
npm run dev
```

El servidor estará disponible en http://localhost:3000

## Build y Producción

```bash
# Compilar TypeScript
npm run build

# Ejecutar en producción
npm start
```

## Testing

```bash
npm test
```

## Estructura del proyecto

```
src/
├── config/          # Configuración (database, etc)
├── controllers/     # Lógica de negocio
├── middleware/      # Middleware (auth, upload, error handling)
├── routes/          # Definición de rutas
└── server.ts        # Entry point
```

## API Endpoints

### Autenticación

#### POST /api/auth/register

Registrar nuevo usuario

**Body:**

```json
{
  "username": "string",
  "email": "string",
  "password": "string"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "token": "jwt-token",
    "user": {
      "id": "uuid",
      "username": "string",
      "email": "string",
      "role": "creator"
    }
  }
}
```

#### POST /api/auth/login

Iniciar sesión

**Body:**

```json
{
  "email": "string",
  "password": "string"
}
```

#### GET /api/auth/me

Obtener usuario actual (requiere autenticación)

**Headers:**

```
Authorization: Bearer {token}
```

### Libros

Todos los endpoints requieren autenticación (JWT token).

#### GET /api/books

Listar libros del usuario actual

**Query params:**

- `page` (opcional): Número de página (default: 1)
- `pageSize` (opcional): Items por página (default: 20)

**Response:**

```json
{
  "success": true,
  "data": {
    "items": [],
    "total": 0,
    "page": 1,
    "pageSize": 20
  }
}
```

#### GET /api/books/:id

Obtener libro específico

#### POST /api/books

Crear nuevo libro

**Body:**

```json
{
  "titulo": "string",
  "pages": [
    {
      "pageNumber": 1,
      "html": "string",
      "symbols": []
    }
  ]
}
```

#### PUT /api/books/:id

Actualizar libro existente

#### DELETE /api/books/:id

Eliminar libro

#### GET /api/books/:id/export

Exportar libro como JSON/ZIP

### Assets

#### GET /api/assets

Listar todos los assets

**Query params:**

- `page` (opcional)
- `pageSize` (opcional)

#### GET /api/assets/:id

Obtener asset específico

#### POST /api/assets

Subir nuevo asset

**Content-Type:** `multipart/form-data`

**Body:**

- `file`: Archivo (imagen, modelo 3D, audio)
- `metadata` (opcional): JSON string con metadata adicional

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "string",
    "type": "3d",
    "fileUrl": "https://...",
    "thumbnailUrl": "https://...",
    "metadata": {},
    "sizeBytes": 12345
  }
}
```

#### DELETE /api/assets/:id

Eliminar asset

## Formato de datos

### Symbol (en JSON de página)

```json
{
  "id": "string",
  "name": "string",
  "icon": "url",
  "xPct": 0.5,
  "yPct": 0.3,
  "width": 64,
  "height": 64,
  "assetId": "uuid",
  "markerType": "imageTarget"
}
```

### Asset Metadata

```json
{
  "animation": ["idle", "play"],
  "scale": 1.2,
  "rotation": { "x": 0, "y": 0, "z": 0 },
  "pivot": { "x": 0, "y": 0, "z": 0 }
}
```

## Variables de Entorno

Ver `.env.example` para la lista completa.

Variables críticas:

- `DATABASE_URL`: Conexión a PostgreSQL
- `JWT_SECRET`: Secret para JWT (cambiar en producción)
- `AWS_*`: Credenciales de AWS S3
- `PORT`: Puerto del servidor (default: 3000)

## Seguridad

- Helmet para headers de seguridad
- CORS configurado
- Rate limiting (100 req / 15 min por IP)
- Validación de tipos de archivo en uploads
- JWT con expiración
- Passwords hasheados con bcrypt

## Deploy

### Heroku

```bash
heroku create makerbook-api
heroku addons:create heroku-postgresql:hobby-dev
heroku config:set JWT_SECRET=your-secret
git push heroku main
heroku run npm run migrate
```

### Docker

```bash
docker build -t makerbook-backend .
docker run -p 3000:3000 --env-file .env makerbook-backend
```

## Troubleshooting

### Error de conexión a base de datos

Verificar que PostgreSQL está corriendo:

```bash
pg_isready
```

### Error de autenticación JWT

Verificar que el JWT_SECRET está configurado en `.env`

## Contribuir

Ver [CONTRIBUTING.md](../../CONTRIBUTING.md) en la raíz del mono-repo.

## Licencia

MIT
