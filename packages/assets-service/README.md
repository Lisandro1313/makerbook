# Assets Service - MakerBook

Servicio para procesar, optimizar y gestionar assets 3D, 2D y audio para MakerBook.

## Funcionalidades

- **Conversión de formatos**: FBX → GLB, OBJ → GLB, etc.
- **Optimización**: Reducción de polígonos, compresión de texturas
- **Generación de thumbnails**: Preview 2D de modelos 3D
- **Validación**: Verificar formato, tamaño, estructura
- **Metadata extraction**: Obtener info de animaciones, materiales, etc.

## Requisitos

- Node.js 18+
- Blender 3.0+ (para conversiones headless)
- FFmpeg (para procesamiento de audio/video)

## Instalación

```bash
npm install
```

### Instalar Blender (headless)

**macOS:**

```bash
brew install --cask blender
```

**Ubuntu/Debian:**

```bash
sudo apt-get install blender
```

**Windows:**
Descargar desde https://www.blender.org/download/

## Scripts Disponibles

### Optimizar modelo 3D

```bash
node scripts/optimize-model.js input.glb output.glb
```

### Generar thumbnail

```bash
node scripts/generate-thumbnail.js model.glb output.png
```

### Batch processing

```bash
node scripts/batch-process.js ./assets/*.glb
```

## Uso

### Desde código

```typescript
import { optimizeGLB, generateThumbnail } from "@makerbook/assets-service";

// Optimizar modelo
const optimized = await optimizeGLB("path/to/model.glb", {
  maxPolyCount: 50000,
  textureSize: 1024,
  compression: true,
});

// Generar thumbnail
const thumbnail = await generateThumbnail("path/to/model.glb", {
  width: 512,
  height: 512,
  camera: "auto",
});
```

### API REST (futuro)

```bash
POST /optimize
Content-Type: multipart/form-data

{
  "file": <GLB file>,
  "options": {
    "maxPolyCount": 50000,
    "textureSize": 1024
  }
}
```

## Configuración

Ver `config.json` para opciones avanzadas.

## Licencia

MIT
