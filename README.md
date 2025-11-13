# MakerBook 📚✨

**Editor de historias interactivas con Realidad Aumentada**

MakerBook es una plataforma híbrida que combina un potente editor de historias con un visor de Realidad Aumentada, permitiendo crear libros interactivos donde símbolos impresos o digitales cobran vida con animaciones 3D, sonido e interactividad.

## 🎯 Características principales

- **Editor Visual**: Escribe historias y posiciona símbolos con una interfaz intuitiva
- **Biblioteca de Assets**: Repositorio extensible de iconos 2D, modelos 3D, sonidos y animaciones
- **Visor AR**: Detecta marcadores y superpone contenido 3D en tiempo real
- **Export Multiplataforma**: Genera PDFs imprimibles con metadatos para AR
- **Cloud Backend**: Sincronización, versionado y gestión de contenido

## 🏗️ Arquitectura

Este es un mono-repositorio que contiene:

```
makerbook/
├── packages/
│   ├── editor-web/      # React editor (Vite + Slate.js)
│   ├── backend/         # Node.js API (Express)
│   ├── viewer-unity/    # Unity AR Viewer (Vuforia)
│   ├── assets-service/  # Procesamiento de assets 3D
│   └── web-ar/          # Alternativa WebAR (A-Frame)
├── infra/               # Infrastructure as Code
└── docs/                # Documentación técnica
```

## 🚀 Quick Start

### Requisitos previos

- Node.js 18+ y npm 9+
- PostgreSQL 14+
- Unity 2022.3+ (para viewer-unity)
- Git

### Instalación

```bash
# Clonar el repositorio
git clone https://github.com/tu-org/makerbook.git
cd makerbook

# Instalar dependencias
npm install

# Configurar variables de entorno
cp packages/backend/.env.example packages/backend/.env
cp packages/editor-web/.env.example packages/editor-web/.env

# Inicializar base de datos
cd packages/backend
npm run migrate

# Volver a raíz
cd ../..
```

### Desarrollo

```bash
# Ejecutar editor web
npm run dev:editor

# Ejecutar backend API
npm run dev:backend

# O ejecutar ambos simultáneamente
npx concurrently "npm run dev:editor" "npm run dev:backend"
```

## 📦 Packages

### Editor Web (`packages/editor-web`)

Editor visual basado en React para crear y editar libros interactivos.

**Stack**: React 18, Vite, Slate.js, TailwindCSS

**Puerto**: http://localhost:5173

[→ Ver documentación completa](./packages/editor-web/README.md)

### Backend API (`packages/backend`)

API REST para gestión de libros, assets y usuarios.

**Stack**: Node.js, Express, PostgreSQL, JWT

**Puerto**: http://localhost:3000

[→ Ver documentación completa](./packages/backend/README.md)

### Viewer Unity (`packages/viewer-unity`)

Aplicación móvil AR para iOS/Android.

**Stack**: Unity 2022.3+, Vuforia, C#

[→ Ver documentación completa](./packages/viewer-unity/README.md)

### Assets Service (`packages/assets-service`)

Servicio para procesar, optimizar y convertir assets 3D.

**Stack**: Node.js, Blender (headless), FFmpeg

[→ Ver documentación completa](./packages/assets-service/README.md)

## 🗄️ Base de Datos

Schema PostgreSQL con las siguientes tablas principales:

- `users` - Usuarios del sistema
- `books` - Libros creados
- `pages` - Páginas de libros
- `assets` - Assets 3D, 2D, audio
- `symbols` - Símbolos posicionados en páginas

[Ver schema completo](./docs/database-schema.md)

## 🔐 Seguridad

- Autenticación JWT
- HTTPS obligatorio en producción
- Validación de uploads
- Rate limiting
- CORS configurado
- Sanitización de inputs

## 🧪 Testing

```bash
# Ejecutar todos los tests
npm test

# Tests con coverage
npm run test:coverage

# Tests en modo watch
npm run test:watch
```

## 📚 Documentación

- [Arquitectura del Sistema](./docs/architecture.md)
- [Guía de Desarrollo](./docs/development-guide.md)
- [API Reference](./docs/api-reference.md)
- [Formato de Export](./docs/export-format.md)
- [Integración Unity](./docs/unity-integration.md)
- [Pipeline de Assets](./docs/assets-pipeline.md)

## 🛠️ Scripts disponibles

```bash
npm run dev:editor     # Ejecutar editor web
npm run dev:backend    # Ejecutar backend API
npm run build          # Build todos los packages
npm run test           # Ejecutar tests
npm run lint           # Linting
npm run clean          # Limpiar builds
```

## 🤝 Contribuir

Ver [CONTRIBUTING.md](./CONTRIBUTING.md) para guidelines de contribución.

## 📄 Licencia

MIT License - ver [LICENSE](./LICENSE) para más detalles.

## 👥 Team

Desarrollado por el equipo de MakerBook.

## 🔗 Links útiles

- [Website](https://makerbook.app)
- [Documentación](https://docs.makerbook.app)
- [Roadmap](https://github.com/tu-org/makerbook/projects)
- [Issues](https://github.com/tu-org/makerbook/issues)

---

**¿Preguntas?** Abre un issue o contacta al equipo en dev@makerbook.app
