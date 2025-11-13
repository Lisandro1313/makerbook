# MakerBook Editor Web

Editor web para crear libros interactivos con Realidad Aumentada.

## Stack Tecnológico

- **React 18** - UI Framework
- **Vite** - Build tool y dev server
- **TypeScript** - Type safety
- **Slate.js** - Editor de texto rico
- **React DnD** - Drag and drop de símbolos
- **Zustand** - State management
- **Axios** - HTTP client
- **TailwindCSS** - Styling
- **Lucide React** - Iconos

## Instalación

```bash
npm install
```

## Configuración

Copia el archivo `.env.example` a `.env` y configura las variables:

```bash
cp .env.example .env
```

Variables disponibles:

- `VITE_API_URL`: URL del backend API (default: http://localhost:3000/api)
- `VITE_APP_NAME`: Nombre de la aplicación
- `VITE_UPLOAD_MAX_SIZE`: Tamaño máximo de upload en bytes

## Desarrollo

```bash
npm run dev
```

La aplicación estará disponible en http://localhost:5173

## Build

```bash
npm run build
```

## Testing

```bash
npm test
```

## Estructura de carpetas

```
src/
├── components/       # Componentes reutilizables
│   ├── TextEditor.tsx
│   ├── PageCanvas.tsx
│   └── SymbolLibrary.tsx
├── pages/           # Páginas de la aplicación
│   ├── EditorPage.tsx
│   ├── DashboardPage.tsx
│   └── LoginPage.tsx
├── services/        # API clients y servicios
│   └── api.ts
├── store/           # Zustand stores
│   └── editorStore.ts
├── types/           # TypeScript types
│   └── index.ts
├── App.tsx          # Componente raíz
├── main.tsx         # Entry point
└── index.css        # Estilos globales
```

## Características principales

### Editor de texto

- Basado en Slate.js para control total del contenido
- Soporte para formato de texto (negrita, cursiva)
- Placeholder personalizable

### Canvas de página

- Drag & drop de símbolos desde la biblioteca
- Posicionamiento preciso con coordenadas relativas
- Selección y eliminación de símbolos
- Tamaño A4 (210x297mm)

### Biblioteca de símbolos

- Grid responsive de assets
- Preview de miniaturas
- Indicador de tipo de asset (3D, 2D, audio)

### Navegación de páginas

- Anterior/Siguiente página
- Añadir/Eliminar páginas
- Contador de páginas

### Persistencia

- Auto-guardado opcional
- Export a ZIP con PDF + JSON
- Sincronización con backend

## Integración con Backend

El editor se comunica con el backend mediante:

- `GET /books` - Lista de libros
- `GET /books/:id` - Obtener libro específico
- `POST /books` - Crear nuevo libro
- `PUT /books/:id` - Actualizar libro
- `DELETE /books/:id` - Eliminar libro
- `GET /books/:id/export` - Exportar libro
- `GET /assets` - Lista de assets
- `POST /assets` - Upload de asset

Ver documentación completa de la API en `/docs/api-reference.md`
