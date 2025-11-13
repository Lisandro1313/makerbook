using UnityEngine;
using System.Collections;
using System.Collections.Generic;
using UnityEngine.Networking;

/// <summary>
/// Handles downloading and spawning 3D models from URLs
/// Caches models for better performance
/// </summary>
public class ModelSpawner : MonoBehaviour
{
    private Dictionary<string, GameObject> cachedModels = new Dictionary<string, GameObject>();
    private Dictionary<string, Coroutine> activeDownloads = new Dictionary<string, Coroutine>();

    [Header("Settings")]
    [SerializeField] private bool enableCaching = true;
    [SerializeField] private int maxCacheSize = 50;

    public IEnumerator SpawnModel(string assetUrl, Vector3 position, Quaternion rotation, float scale)
    {
        // Check if already cached
        if (enableCaching && cachedModels.ContainsKey(assetUrl))
        {
            Debug.Log($"Using cached model: {assetUrl}");
            InstantiateModel(cachedModels[assetUrl], position, rotation, scale);
            yield break;
        }

        // Check if already downloading
        if (activeDownloads.ContainsKey(assetUrl))
        {
            Debug.Log($"Already downloading: {assetUrl}");
            yield return activeDownloads[assetUrl];

            if (cachedModels.ContainsKey(assetUrl))
            {
                InstantiateModel(cachedModels[assetUrl], position, rotation, scale);
            }
            yield break;
        }

        // Start new download
        Coroutine downloadCoroutine = StartCoroutine(DownloadAndLoadModel(assetUrl, position, rotation, scale));
        activeDownloads[assetUrl] = downloadCoroutine;

        yield return downloadCoroutine;

        activeDownloads.Remove(assetUrl);
    }

    IEnumerator DownloadAndLoadModel(string url, Vector3 position, Quaternion rotation, float scale)
    {
        Debug.Log($"⬇️ Downloading model from: {url}");

        string tempPath = System.IO.Path.Combine(Application.temporaryCachePath, System.Guid.NewGuid().ToString() + ".glb");

        using (UnityWebRequest www = UnityWebRequest.Get(url))
        {
            yield return www.SendWebRequest();

            if (www.result != UnityWebRequest.Result.Success)
            {
                Debug.LogError($"Failed to download model: {www.error}");
                yield break;
            }

            // Save to temp file
            System.IO.File.WriteAllBytes(tempPath, www.downloadHandler.data);
            Debug.Log($"✅ Downloaded {www.downloadHandler.data.Length} bytes");
        }

        // Load GLB model
        GameObject model = null;

#if UNITY_EDITOR || DEVELOPMENT_BUILD
        // In development, use GLTFUtility or similar library
        // model = Siccity.GLTFUtility.Importer.LoadFromFile(tempPath);
#else
        // In production build, load using your preferred GLB loader
#endif

        // For now, create a placeholder cube
        model = CreatePlaceholderModel();

        if (model != null)
        {
            // Cache the model
            if (enableCaching)
            {
                CacheModel(url, model);
            }

            // Instantiate
            InstantiateModel(model, position, rotation, scale);
        }

        // Cleanup temp file
        if (System.IO.File.Exists(tempPath))
        {
            System.IO.File.Delete(tempPath);
        }
    }

    void InstantiateModel(GameObject prefab, Vector3 pos, Quaternion rot, float scale)
    {
        GameObject instance = Instantiate(prefab, pos, rot);
        instance.transform.localScale = Vector3.one * scale;

        // Add components for interaction
        if (instance.GetComponent<Collider>() == null)
        {
            instance.AddComponent<BoxCollider>();
        }

        // Play animation if exists
        Animator animator = instance.GetComponent<Animator>();
        if (animator != null && animator.runtimeAnimatorController != null)
        {
            animator.Play("idle");
        }

        Debug.Log($"✨ Spawned model at {pos}");
    }

    void CacheModel(string url, GameObject model)
    {
        if (cachedModels.Count >= maxCacheSize)
        {
            // Remove oldest cached model (simple FIFO)
            var firstKey = new List<string>(cachedModels.Keys)[0];
            Destroy(cachedModels[firstKey]);
            cachedModels.Remove(firstKey);
        }

        cachedModels[url] = model;
        model.SetActive(false); // Hide the original
        DontDestroyOnLoad(model);
    }

    GameObject CreatePlaceholderModel()
    {
        // Create a simple placeholder for testing
        GameObject placeholder = GameObject.CreatePrimitive(PrimitiveType.Cube);
        placeholder.name = "PlaceholderModel";

        // Add some color
        Renderer renderer = placeholder.GetComponent<Renderer>();
        if (renderer != null)
        {
            renderer.material.color = new Color(
                Random.Range(0.3f, 1f),
                Random.Range(0.3f, 1f),
                Random.Range(0.3f, 1f)
            );
        }

        return placeholder;
    }

    void OnDestroy()
    {
        // Cleanup cached models
        foreach (var model in cachedModels.Values)
        {
            if (model != null)
            {
                Destroy(model);
            }
        }
        cachedModels.Clear();
    }
}
