# MakerBook AR Viewer - Unity Project

Aplicación móvil de Realidad Aumentada para iOS y Android que detecta marcadores de imagen y superpone modelos 3D animados.

## Requisitos

- **Unity 2022.3 LTS** o superior
- **Vuforia Engine** (incluido en Unity)
- **Android SDK** (para builds Android)
- **Xcode** (para builds iOS, solo en macOS)

## Setup Inicial

### 1. Abrir proyecto en Unity

```bash
# Desde Unity Hub, abrir la carpeta:
makerbook/packages/viewer-unity
```

### 2. Configurar Vuforia

1. Ir a `Window > Vuforia Configuration`
2. Agregar tu **Vuforia License Key**
   - Obtenerla en: https://developer.vuforia.com/vui/develop/licenses
3. Configurar **Database** para Image Targets

### 3. Importar paquetes necesarios

- Vuforia Engine AR
- TextMeshPro
- Universal RP (opcional, para mejor rendimiento móvil)
- GLTFUtility (para cargar modelos `.glb` en runtime)

```bash
# Instalar GLTFUtility desde Package Manager:
# Add package from git URL:
https://github.com/Siccity/GLTFUtility.git
```

## Estructura del Proyecto

```
Assets/
├── Scenes/
│   └── MainARScene.unity          # Escena principal
├── Scripts/
│   ├── ARManager.cs               # Control principal de AR
│   ├── BookDataLoader.cs          # Carga JSON del libro
│   ├── ImageTargetHandler.cs      # Manejo de detección de targets
│   ├── ModelSpawner.cs            # Spawn de modelos 3D
│   └── NetworkManager.cs          # Descarga de assets desde backend
├── Prefabs/
│   └── ARModelContainer.prefab    # Contenedor para modelos 3D
├── Materials/
├── Resources/
│   └── BookData/                  # JSON de libros (para testing)
└── Plugins/
```

## Scripts Principales

### ARManager.cs

Script principal que orquesta todo el sistema AR:

```csharp
using UnityEngine;
using Vuforia;

public class ARManager : MonoBehaviour
{
    public static ARManager Instance;

    private BookData currentBook;

    void Awake()
    {
        if (Instance == null)
            Instance = this;
        else
            Destroy(gameObject);
    }

    void Start()
    {
        // Initialize Vuforia
        VuforiaARController.Instance.RegisterVuforiaStartedCallback(OnVuforiaStarted);
    }

    void OnVuforiaStarted()
    {
        // Load book data
        StartCoroutine(LoadBookData());
    }

    IEnumerator LoadBookData()
    {
        // Fetch book JSON from backend or local
        // Parse and store book data
        // Setup image targets dynamically
    }
}
```

### ImageTargetHandler.cs

Detecta cuando un image target es encontrado y spawnea el modelo correspondiente:

```csharp
using UnityEngine;
using Vuforia;

public class ImageTargetHandler : MonoBehaviour
{
    private ObserverBehaviour mObserverBehaviour;
    private int pageNumber;

    void Start()
    {
        mObserverBehaviour = GetComponent<ObserverBehaviour>();

        if (mObserverBehaviour)
        {
            mObserverBehaviour.OnTargetStatusChanged += OnTargetStatusChanged;
        }
    }

    void OnTargetStatusChanged(ObserverBehaviour behaviour, TargetStatus targetStatus)
    {
        if (targetStatus.Status == Status.TRACKED ||
            targetStatus.Status == Status.EXTENDED_TRACKED)
        {
            OnTargetFound();
        }
        else
        {
            OnTargetLost();
        }
    }

    void OnTargetFound()
    {
        // Get page data from ARManager
        // Spawn symbols for this page
        Debug.Log($"Target found: Page {pageNumber}");
    }

    void OnTargetLost()
    {
        // Optional: cleanup or pause animations
        Debug.Log("Target lost");
    }
}
```

### ModelSpawner.cs

Descarga y spawnea modelos 3D desde URLs:

```csharp
using UnityEngine;
using Siccity.GLTFUtility;
using System.Collections;
using System.Collections.Generic;

public class ModelSpawner : MonoBehaviour
{
    private Dictionary<string, GameObject> cachedModels = new Dictionary<string, GameObject>();

    public IEnumerator SpawnModel(string assetUrl, Vector3 position, Quaternion rotation, float scale)
    {
        // Check cache
        if (cachedModels.ContainsKey(assetUrl))
        {
            InstantiateModel(cachedModels[assetUrl], position, rotation, scale);
            yield break;
        }

        // Download and load GLB
        string tempPath = Application.temporaryCachePath + "/temp.glb";
        yield return DownloadFile(assetUrl, tempPath);

        // Load with GLTFUtility
        GameObject model = Importer.LoadFromFile(tempPath);

        if (model != null)
        {
            cachedModels[assetUrl] = model;
            InstantiateModel(model, position, rotation, scale);
        }
    }

    void InstantiateModel(GameObject prefab, Vector3 pos, Quaternion rot, float scale)
    {
        GameObject instance = Instantiate(prefab, pos, rot, transform);
        instance.transform.localScale = Vector3.one * scale;

        // Play animation if exists
        Animator animator = instance.GetComponent<Animator>();
        if (animator != null)
        {
            animator.Play("idle");
        }
    }

    IEnumerator DownloadFile(string url, string savePath)
    {
        using (UnityEngine.Networking.UnityWebRequest www = UnityEngine.Networking.UnityWebRequest.Get(url))
        {
            yield return www.SendWebRequest();

            if (www.result == UnityEngine.Networking.UnityWebRequest.Result.Success)
            {
                System.IO.File.WriteAllBytes(savePath, www.downloadHandler.data);
            }
        }
    }
}
```

## Formato de Datos

El visor espera un JSON con este formato:

```json
{
  "id": "book-uuid",
  "titulo": "Mi Libro",
  "pages": [
    {
      "pageNumber": 1,
      "symbols": [
        {
          "id": "symbol-1",
          "name": "Dragon",
          "assetId": "asset-uuid",
          "xPct": 0.5,
          "yPct": 0.3,
          "width": 64,
          "height": 64,
          "markerType": "imageTarget"
        }
      ]
    }
  ]
}
```

## Configuración de Image Targets

### Opción 1: Vuforia Cloud Database

1. Crear database en Vuforia Developer Portal
2. Subir imágenes de las páginas como targets
3. Descargar Unity package e importar
4. Asignar page numbers a cada target

### Opción 2: Runtime Image Target

```csharp
// Crear target en runtime desde imagen
ImageTargetBehaviour imageTarget = mObserverBehaviour.TargetBehaviour as ImageTargetBehaviour;
Texture2D targetTexture = LoadPageImage(pageNumber);
imageTarget.RuntimeImageSource.SetTexture(targetTexture);
```

## Build para Plataformas

### Android

```
File > Build Settings
Platform: Android
Player Settings:
  - Minimum API Level: 24
  - Target API Level: 31+
  - Scripting Backend: IL2CPP
  - Target Architectures: ARM64

Build!
```

### iOS

```
File > Build Settings
Platform: iOS
Player Settings:
  - Target minimum iOS Version: 12.0
  - Camera Usage Description: "AR necesita acceso a la cámara"

Build!
Abrir en Xcode y configurar signing
```

## Testing

### En Editor (Play Mode)

Vuforia permite testing con webcam en Unity Editor:

1. Print test images
2. Play scene
3. Show images to webcam

### En Dispositivo

```bash
# Android via ADB
adb install app.apk

# iOS via Xcode
Open .xcodeproj and Run
```

## Optimización

- **LOD Groups**: Usar Level of Detail para modelos complejos
- **Texture Compression**: ASTC para móvil
- **Occlusion Culling**: Enabled
- **Max GLB Size**: 5MB por modelo recomendado
- **Target Resolution**: 512x512 mínimo para image targets

## Troubleshooting

### "Vuforia failed to initialize"

- Verificar license key en Vuforia Configuration
- Verificar permisos de cámara

### "Model not loading"

- Verificar URL del asset
- Check console logs
- Verificar formato GLB (binary)

### "Poor tracking performance"

- Mejorar iluminación
- Usar imágenes con más contraste y detalles
- Image target rating debe ser 4-5 estrellas en Vuforia

## Roadmap

- [ ] Soporte para múltiples páginas simultáneas
- [ ] Animaciones interactivas (tap on model)
- [ ] Audio espacial
- [ ] Recording de sesiones AR
- [ ] Cloud anchors para compartir experiencias

## Recursos

- [Vuforia Documentation](https://library.vuforia.com/)
- [GLTFUtility GitHub](https://github.com/Siccity/GLTFUtility)
- [Unity Manual - AR](https://docs.unity3d.com/Manual/AR.html)

## Licencia

MIT
