using UnityEngine;
using Vuforia;
using System.Collections;

/// <summary>
/// Main AR Manager that orchestrates the AR experience
/// Loads book data and manages image target detection
/// </summary>
public class ARManager : MonoBehaviour
{
    public static ARManager Instance { get; private set; }

    [Header("Configuration")]
    [SerializeField] private string backendApiUrl = "http://localhost:3000/api";
    [SerializeField] private string bookId;

    [Header("Prefabs")]
    [SerializeField] private GameObject imageTargetPrefab;
    [SerializeField] private GameObject modelContainerPrefab;

    private BookData currentBook;
    private ModelSpawner modelSpawner;

    void Awake()
    {
        if (Instance == null)
        {
            Instance = this;
            DontDestroyOnLoad(gameObject);
        }
        else
        {
            Destroy(gameObject);
            return;
        }

        modelSpawner = GetComponent<ModelSpawner>();
        if (modelSpawner == null)
        {
            modelSpawner = gameObject.AddComponent<ModelSpawner>();
        }
    }

    void Start()
    {
        // Register Vuforia initialization callback
        VuforiaApplication.Instance.OnVuforiaStarted += OnVuforiaStarted;
    }

    void OnVuforiaStarted()
    {
        Debug.Log("Vuforia started successfully");
        StartCoroutine(LoadBookData());
    }

    IEnumerator LoadBookData()
    {
        // TODO: Fetch book data from backend API
        // For now, load from Resources (for testing)
        TextAsset bookJson = Resources.Load<TextAsset>($"BookData/{bookId}");

        if (bookJson != null)
        {
            currentBook = JsonUtility.FromJson<BookData>(bookJson.text);
            Debug.Log($"Loaded book: {currentBook.titulo} with {currentBook.pages.Length} pages");
            SetupImageTargets();
        }
        else
        {
            Debug.LogError($"Failed to load book data for bookId: {bookId}");
        }

        yield return null;
    }

    void SetupImageTargets()
    {
        // Setup image targets for each page
        // In production, you would load these from Vuforia Cloud or set them up dynamically
        foreach (PageData page in currentBook.pages)
        {
            Debug.Log($"Setting up image target for page {page.pageNumber}");
            // Image targets should be configured in Vuforia or created at runtime
        }
    }

    public void OnPageDetected(int pageNumber)
    {
        PageData page = GetPageData(pageNumber);
        if (page != null)
        {
            SpawnSymbolsForPage(page);
        }
    }

    PageData GetPageData(int pageNumber)
    {
        foreach (PageData page in currentBook.pages)
        {
            if (page.pageNumber == pageNumber)
            {
                return page;
            }
        }
        return null;
    }

    void SpawnSymbolsForPage(PageData page)
    {
        foreach (SymbolData symbol in page.symbols)
        {
            Vector3 position = CalculateWorldPosition(symbol.xPct, symbol.yPct);
            float scale = symbol.width / 64f; // Normalize to default size

            StartCoroutine(modelSpawner.SpawnModel(
                GetAssetUrl(symbol.assetId),
                position,
                Quaternion.identity,
                scale
            ));
        }
    }

    Vector3 CalculateWorldPosition(float xPct, float yPct)
    {
        // Convert percentage coordinates to world coordinates relative to image target
        // Assuming A4 size (210mm x 297mm) scaled to Unity units
        float x = (xPct - 0.5f) * 0.21f; // 21cm = 0.21 Unity units
        float y = (yPct - 0.5f) * 0.297f; // 29.7cm = 0.297 Unity units
        return new Vector3(x, 0.05f, -y); // Slightly above the target
    }

    string GetAssetUrl(string assetId)
    {
        return $"{backendApiUrl}/assets/{assetId}";
    }

    void OnDestroy()
    {
        if (VuforiaApplication.Instance != null)
        {
            VuforiaApplication.Instance.OnVuforiaStarted -= OnVuforiaStarted;
        }
    }
}

// Data structures
[System.Serializable]
public class BookData
{
    public string id;
    public string titulo;
    public string autorId;
    public PageData[] pages;
}

[System.Serializable]
public class PageData
{
    public int pageNumber;
    public string html;
    public SymbolData[] symbols;
}

[System.Serializable]
public class SymbolData
{
    public string id;
    public string name;
    public string icon;
    public float xPct;
    public float yPct;
    public int width;
    public int height;
    public string assetId;
    public string markerType;
}
