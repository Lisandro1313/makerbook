# Assets de Ejemplo para MakerBook

Esta carpeta contiene ejemplos y referencias de assets 3D que se pueden usar en MakerBook.

## 📦 Assets Recomendados para MVP

### 1. Personajes Básicos

#### Dragón

- **Tipo**: Modelo 3D animado
- **Formato**: `.glb` (binary GLTF)
- **Tamaño**: 2-5 MB
- **Animaciones**: `idle`, `fly`, `roar`
- **Source recomendado**: [Sketchfab Free Models](https://sketchfab.com/search?features=downloadable&licenses=7c23a1ba438d4306920229c12afcb5f2&type=models)

#### Caballero

- **Tipo**: Modelo 3D animado
- **Formato**: `.glb`
- **Tamaño**: 1-3 MB
- **Animaciones**: `idle`, `walk`, `attack`

### 2. Objetos Interactivos

#### Castillo

- **Tipo**: Modelo 3D estático
- **Formato**: `.glb`
- **Tamaño**: 3-7 MB
- **Features**: Torres, puerta, murallas

#### Árbol Mágico

- **Tipo**: Modelo 3D con partículas
- **Formato**: `.glb`
- **Tamaño**: 1-2 MB
- **Features**: Hojas animadas, brillo

### 3. Efectos y Ambiente

#### Sol

- **Tipo**: Esfera 3D con shader
- **Formato**: `.glb`
- **Tamaño**: <500 KB
- **Features**: Rayos, rotación

#### Nube

- **Tipo**: Modelo 3D con transparencia
- **Formato**: `.glb`
- **Tamaño**: <300 KB
- **Features**: Movimiento flotante

#### Fuego

- **Tipo**: Partículas
- **Formato**: `.glb` + textura
- **Tamaño**: <1 MB
- **Features**: Llamas animadas, humo

## 🎨 Especificaciones Técnicas

### Modelos 3D

**Formato preferido**: GLB (GLTF Binary)

**Límites recomendados:**

- Polígonos: 5,000 - 50,000 tris
- Texturas: 1024x1024 o 2048x2048 máx
- Tamaño archivo: < 10 MB
- Materiales: PBR (Physically Based Rendering)

**Optimizaciones:**

```
- LOD (Level of Detail) con 3 niveles
- Texture compression: ASTC para móvil
- Bake lighting cuando sea posible
- Combinar meshes similares
```

### Animaciones

**Formato**: Incluidas en GLB

**Tipos recomendados:**

- `idle`: Loop infinito, sutil
- `action`: Una vez o loop corto
- `exit`: Transición de salida

**Frame rate**: 24-30 FPS

**Duración**: 1-5 segundos típicamente

### Audio

**Formato**: MP3 o WAV

**Especificaciones:**

- Bitrate: 128-192 kbps
- Sample rate: 44.1 kHz
- Canales: Mono o Stereo
- Tamaño: < 500 KB por clip

## 🔗 Fuentes de Assets Gratuitos

### Modelos 3D

1. **Sketchfab** (Free Downloads)

   - https://sketchfab.com/
   - Filtrar por Creative Commons License

2. **Poly Pizza**

   - https://poly.pizza/
   - Modelos optimizados para web/móvil

3. **Quaternius**

   - https://quaternius.com/packs.html
   - Packs completos gratis

4. **Kenney**

   - https://kenney.nl/assets
   - Assets minimalistas de calidad

5. **OpenGameArt**
   - https://opengameart.org/art-search-advanced?keys=&field_art_type_tid%5B%5D=10
   - Modelos 3D libres

### Sonidos

1. **Freesound**

   - https://freesound.org/

2. **Zapsplat**

   - https://www.zapsplat.com/

3. **BBC Sound Effects**
   - https://sound-effects.bbcrewind.co.uk/

## 🛠️ Herramientas de Creación

### Modelado 3D

- **Blender** (Gratis, open source)

  - https://www.blender.org/
  - Plugin para export GLB: Built-in

- **Cinema 4D** (Pago)
- **Maya** (Pago)

### Optimización

- **gltf-pipeline** (CLI)

  ```bash
  npm install -g gltf-pipeline
  gltf-pipeline -i model.gltf -o model.glb -d
  ```

- **glTF-Transform** (CLI)

  ```bash
  npm install -g @gltf-transform/cli
  gltf-transform optimize model.glb output.glb
  ```

- **RapidCompact** (Online)
  - https://rapidcompact.com/

### Preview

- **Babylon Sandbox**

  - https://sandbox.babylonjs.com/

- **Three.js Editor**

  - https://threejs.org/editor/

- **Model Viewer**
  - https://modelviewer.dev/

## 📋 Checklist de Asset

Antes de subir un asset a MakerBook:

- [ ] Formato GLB (binary GLTF)
- [ ] Tamaño < 10 MB
- [ ] Texturas incluidas en GLB
- [ ] Escala apropiada (1 Unity unit = 1 metro)
- [ ] Pivot point correcto (base del objeto)
- [ ] Sin errores en console
- [ ] Animaciones smooth (sin pops)
- [ ] Probado en móvil de gama media
- [ ] Licencia compatible (CC0, CC-BY, o similar)

## 🎯 Asset Básico de Ejemplo

Para empezar rápido, puedes usar este asset simple:

### Cubo Animado

```javascript
// Crear en Blender:
// 1. Crear cubo (2x2x2 units)
// 2. Aplicar material PBR básico
// 3. Añadir animación de rotación (360° en Y axis, 2 segundos)
// 4. Export como GLB

// Metadata sugerido:
{
  "name": "Cubo Mágico",
  "type": "3d",
  "metadata": {
    "animation": ["spin"],
    "scale": 1.0,
    "pivot": { "x": 0, "y": 0, "z": 0 }
  }
}
```

## 📦 Estructura de Carpeta de Assets

```
assets/
├── 3d/
│   ├── characters/
│   │   ├── dragon.glb
│   │   ├── knight.glb
│   │   └── princess.glb
│   ├── objects/
│   │   ├── castle.glb
│   │   ├── tree.glb
│   │   └── rock.glb
│   └── effects/
│       ├── fire.glb
│       ├── sparkles.glb
│       └── smoke.glb
├── 2d/
│   ├── icons/
│   │   ├── dragon-icon.png
│   │   ├── knight-icon.png
│   │   └── castle-icon.png
│   └── thumbnails/
│       └── (thumbnails de los 3D)
└── audio/
    ├── dragon-roar.mp3
    ├── sword-clang.mp3
    └── magic-spell.mp3
```

## 🔧 Script de Batch Upload

```bash
# Script para subir múltiples assets a la vez
# upload-assets.sh

#!/bin/bash

ASSETS_DIR="./assets/3d"
API_URL="http://localhost:3000/api/assets"
TOKEN="your-jwt-token"

for file in $ASSETS_DIR/*.glb; do
  echo "Uploading $file..."
  curl -X POST $API_URL \
    -H "Authorization: Bearer $TOKEN" \
    -F "file=@$file" \
    -F "metadata={\"scale\":1.0}"
done

echo "✅ All assets uploaded!"
```

## 🎨 Convenciones de Naming

- **Modelos 3D**: `lowercase-with-dashes.glb`

  - Ejemplo: `magic-dragon.glb`, `stone-castle.glb`

- **Iconos 2D**: `matching-name-icon.png`

  - Ejemplo: `magic-dragon-icon.png`

- **Audio**: `descriptive-sound.mp3`
  - Ejemplo: `dragon-roar.mp3`, `fire-crackling.mp3`

## 📄 Licencias Recomendadas

Para assets que crees:

- **CC0 (Public Domain)**: Máxima libertad, sin atribución requerida
- **CC-BY 4.0**: Atribución requerida, modificación permitida
- **CC-BY-SA 4.0**: Atribución + share-alike

Para assets de terceros:

- Siempre verificar y cumplir con la licencia
- Incluir créditos en metadata
- No redistribuir sin permiso

## 🆘 Soporte

¿Problemas con assets?

- Slack: #assets-help
- Email: assets@makerbook.app
- Documentación: docs/assets-pipeline.md

---

**Happy Creating!** 🎨✨
