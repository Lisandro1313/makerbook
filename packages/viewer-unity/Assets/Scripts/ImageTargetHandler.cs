using UnityEngine;
using Vuforia;

/// <summary>
/// Handles image target detection events
/// Attach this script to each Image Target in the scene
/// </summary>
public class ImageTargetHandler : MonoBehaviour
{
    [SerializeField] private int pageNumber = 1;

    private ObserverBehaviour mObserverBehaviour;
    private bool isTracking = false;
    private Transform symbolContainer;

    void Start()
    {
        mObserverBehaviour = GetComponent<ObserverBehaviour>();

        if (mObserverBehaviour)
        {
            mObserverBehaviour.OnTargetStatusChanged += OnTargetStatusChanged;
        }
        else
        {
            Debug.LogError("ObserverBehaviour not found on " + gameObject.name);
        }

        // Create container for spawned models
        symbolContainer = new GameObject($"Page{pageNumber}_Symbols").transform;
        symbolContainer.SetParent(transform);
        symbolContainer.localPosition = Vector3.zero;
        symbolContainer.localRotation = Quaternion.identity;
    }

    void OnTargetStatusChanged(ObserverBehaviour behaviour, TargetStatus targetStatus)
    {
        if (targetStatus.Status == Status.TRACKED ||
            targetStatus.Status == Status.EXTENDED_TRACKED)
        {
            if (!isTracking)
            {
                OnTargetFound();
            }
        }
        else
        {
            if (isTracking)
            {
                OnTargetLost();
            }
        }
    }

    void OnTargetFound()
    {
        isTracking = true;
        Debug.Log($"📖 Page {pageNumber} detected!");

        // Show symbol container
        if (symbolContainer != null)
        {
            symbolContainer.gameObject.SetActive(true);
        }

        // Notify AR Manager
        if (ARManager.Instance != null)
        {
            ARManager.Instance.OnPageDetected(pageNumber);
        }

        // Play found sound/haptic feedback
        PlayTargetFoundFeedback();
    }

    void OnTargetLost()
    {
        isTracking = false;
        Debug.Log($"📖 Page {pageNumber} lost");

        // Optional: Keep models visible or hide them
        // symbolContainer.gameObject.SetActive(false);
    }

    void PlayTargetFoundFeedback()
    {
        // TODO: Play sound effect
        // TODO: Haptic feedback on mobile
    }

    void OnDestroy()
    {
        if (mObserverBehaviour != null)
        {
            mObserverBehaviour.OnTargetStatusChanged -= OnTargetStatusChanged;
        }
    }
}
