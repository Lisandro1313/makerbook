# Arquitectura del Sistema MakerBook

## Visión General

MakerBook es una plataforma completa para crear y experimentar libros interactivos con Realidad Aumentada. El sistema se compone de tres componentes principales que se comunican entre sí:

```
┌─────────────────┐
│   Editor Web    │ ← Usuario crea libros
│  (React + Vite) │
└────────┬────────┘
         │
         │ HTTP/REST
         ↓
┌─────────────────┐
│   Backend API   │ ← Almacena datos y assets
│ (Node + Express)│
└────────┬────────┘
         │
         │ PostgreSQL / S3
         ↓
┌─────────────────┐
│   Viewer Unity  │ ← Lee libros y muestra AR
│ (AR Mobile App) │
└─────────────────┘
```

## Componentes Principales

### 1. Editor Web (Frontend)

**Tecnologías:**

- React 18 + TypeScript
- Vite (build tool)
- Slate.js (rich text editor)
- React DnD (drag & drop)
- Zustand (state management)
- TailwindCSS (estilos)

**Responsabilidades:**

- Interfaz para escribir historias
- Posicionamiento de símbolos en páginas
- Gestión de biblioteca de assets
- Preview en tiempo real
- Export de libros (PDF + JSON)

**Flujo de trabajo:**

```
Usuario escribe texto
    ↓
Arrastra símbolo desde biblioteca
    ↓
Posiciona símbolo en página (% coordinates)
    ↓
Guarda libro en backend
    ↓
Exporta PDF imprimible + metadata JSON
```

**Estado Global (Zustand):**

```typescript
{
  currentBook: Book | null;
  currentPage: number;
  selectedSymbol: Symbol | null;
  isLoading: boolean;
  isSaving: boolean;
}
```

### 2. Backend API

**Tecnologías:**

- Node.js + TypeScript
- Express (web framework)
- PostgreSQL (base de datos)
- AWS S3 (storage de assets)
- JWT (autenticación)
- Bcrypt (hash de passwords)

**Endpoints principales:**

```
/api/auth/*         - Autenticación
/api/books/*        - CRUD de libros
/api/assets/*       - Gestión de assets 3D/2D/audio
/api/books/:id/export - Export de libro
```

**Base de Datos (PostgreSQL):**

```sql
users
├─ id (UUID)
├─ username
├─ email
├─ password (hashed)
└─ role

books
├─ id (UUID)
├─ titulo
├─ autor_id → users(id)
└─ created_at

pages
├─ id (UUID)
├─ book_id → books(id)
├─ page_number
├─ html
└─ symbols (JSONB)

assets
├─ id (UUID)
├─ name
├─ type (3d/2d/audio/video)
├─ file_url (S3)
├─ metadata (JSONB)
└─ size_bytes
```

**Flujo de upload de assets:**

```
User upload file (multipart/form-data)
    ↓
Multer middleware valida tipo/tamaño
    ↓
Upload a S3 bucket
    ↓
Guardar URL + metadata en PostgreSQL
    ↓
Retornar asset ID al frontend
```

### 3. Viewer AR (Unity)

**Tecnologías:**

- Unity 2022.3 LTS
- Vuforia Engine (image tracking)
- C# Scripts
- GLTFUtility (load .glb models)

**Componentes Unity:**

- **ARManager**: Controlador principal
- **ImageTargetHandler**: Detecta páginas
- **ModelSpawner**: Descarga y spawnea modelos 3D
- **NetworkManager**: Comunicación con backend

**Flujo AR:**

```
App inicia
    ↓
Carga datos del libro (JSON)
    ↓
Usuario apunta cámara a página impresa
    ↓
Vuforia detecta Image Target (página)
    ↓
ImageTargetHandler identifica página
    ↓
ModelSpawner descarga modelos 3D
    ↓
Spawnea modelos en coordenadas relativas
    ↓
Usuario ve modelos 3D animados sobre página
```

**Coordenadas de Posicionamiento:**

El editor guarda posiciones como porcentajes (0-1):

```javascript
// Frontend
symbol.xPct = 0.5; // Centro horizontal
symbol.yPct = 0.3; // 30% desde arriba
```

Unity convierte a coordenadas mundiales:

```csharp
// Unity
float x = (xPct - 0.5f) * 0.21f;  // A4 width = 21cm
float y = (yPct - 0.5f) * 0.297f; // A4 height = 29.7cm
Vector3 pos = new Vector3(x, 0.05f, -y);
```

## Formato de Datos

### Libro Completo (JSON)

```json
{
  "id": "uuid-v4",
  "titulo": "El Dragón Mágico",
  "autorId": "user-uuid",
  "pages": [
    {
      "pageNumber": 1,
      "html": "<p>Había una vez un dragón...</p>",
      "symbols": [
        {
          "id": "sym-1",
          "name": "Dragon",
          "icon": "https://.../dragon-icon.png",
          "xPct": 0.5,
          "yPct": 0.3,
          "width": 64,
          "height": 64,
          "assetId": "asset-dragon-uuid",
          "markerType": "imageTarget"
        }
      ]
    }
  ],
  "createdAt": "2025-01-15T10:00:00Z",
  "updatedAt": "2025-01-15T12:30:00Z"
}
```

### Asset 3D (Metadata)

```json
{
  "id": "asset-uuid",
  "name": "Dragon Animated",
  "type": "3d",
  "fileUrl": "https://s3.../dragon.glb",
  "previewUrl": "https://s3.../dragon-preview.png",
  "thumbnailUrl": "https://s3.../dragon-thumb.png",
  "metadata": {
    "animation": ["idle", "fly", "roar"],
    "scale": 1.2,
    "rotation": { "x": 0, "y": 180, "z": 0 },
    "pivot": { "x": 0, "y": 0, "z": 0 }
  },
  "sizeBytes": 2456789,
  "createdAt": "2025-01-10T14:00:00Z"
}
```

## Seguridad

### Autenticación (JWT)

```
1. User → POST /api/auth/login {email, password}
2. Backend valida credenciales
3. Backend genera JWT token
4. Token = { userId, email, role }
5. Frontend guarda token en localStorage
6. Requests subsecuentes incluyen: Authorization: Bearer {token}
```

### Validaciones

**Backend:**

- Sanitización de inputs (evitar SQL injection)
- Rate limiting (100 req / 15 min)
- File type validation en uploads
- Max file size: 100MB
- CORS configurado para dominios permitidos

**Frontend:**

- Form validation con tipos TypeScript
- XSS prevention (React escapa por default)
- Token expiration handling

## Performance

### Frontend

- Code splitting con Vite
- Lazy loading de componentes
- Debouncing en autosave
- Image optimization

### Backend

- Connection pooling (PostgreSQL)
- Caching de queries frecuentes
- Compresión de responses (gzip)
- S3 CDN para assets

### Unity

- Model LOD (Level of Detail)
- Texture compression (ASTC)
- Object pooling para instancias
- Async asset loading
- Cache de modelos descargados

## Escalabilidad

### Horizontal Scaling

```
Load Balancer
    ├─ Backend Instance 1
    ├─ Backend Instance 2
    └─ Backend Instance 3
         ↓
    PostgreSQL (Primary + Replicas)
         ↓
    S3 (Auto-scaling storage)
```

### Consideraciones:

- Sesiones stateless (JWT)
- Assets en CDN (S3)
- Database indexing optimizado
- Redis para cache (futuro)

## Monitoreo

### Métricas clave:

- Request latency (backend)
- Error rate (4xx, 5xx)
- Database query time
- S3 upload/download speed
- Unity app crashes (Firebase Crashlytics)
- AR tracking success rate

### Logging:

- Morgan (HTTP requests)
- Winston (application logs)
- Unity Debug.Log → Analytics

## Deployment

### Desarrollo

```
Frontend: localhost:5173 (Vite dev server)
Backend: localhost:3000 (nodemon)
Database: localhost:5432 (PostgreSQL)
```

### Producción

```
Frontend: Netlify / Vercel
Backend: AWS ECS / Heroku / DigitalOcean
Database: AWS RDS PostgreSQL
Storage: AWS S3
Unity App: Google Play / App Store
```

## Flujo End-to-End

```
1. Autor crea cuenta en editor web
2. Autor escribe historia en página
3. Autor arrastra símbolo "dragón" a la página
4. Autor guarda libro (API → PostgreSQL)
5. Autor exporta libro como PDF
6. Autor imprime PDF en papel

--- Experiencia AR ---

7. Lector descarga app Unity
8. Lector abre app y carga el libro
9. Lector apunta cámara a página impresa
10. Vuforia detecta la página como Image Target
11. Unity descarga modelo 3D del dragón desde S3
12. Unity spawnea dragón en coordenadas correctas
13. Lector ve dragón 3D animado sobre el papel
14. Lector puede tocar modelo para interacciones
```

## Próximos Pasos

### MVP (mínimo viable)

- ✅ Editor básico funcional
- ✅ Backend con CRUD completo
- ✅ Unity con detección de 1 página
- ⬜ 5 assets 3D de ejemplo
- ⬜ Export PDF con marcadores
- ⬜ Deploy en producción

### Features Futuras

- Multi-usuario colaborativo
- Versionado de libros
- Marketplace de assets
- Templates prediseñados
- Analytics de uso
- Gamificación (achievements)
- Social sharing
- Cloud anchors para AR compartida

## Referencias Técnicas

- [React Documentation](https://react.dev/)
- [Vite Guide](https://vitejs.dev/guide/)
- [Express.js](https://expressjs.com/)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [Vuforia Developer](https://developer.vuforia.com/)
- [Unity Manual](https://docs.unity3d.com/)
- [GLB/GLTF Spec](https://www.khronos.org/gltf/)
