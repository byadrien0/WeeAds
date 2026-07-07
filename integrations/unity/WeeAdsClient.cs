// WeeAds pour Unity — client minimal (UnityWebRequest, aucune dépendance).
// Docs : https://adnow-production.up.railway.app/plateformes/unity
//
// Usage :
//   1. Dépose ce fichier dans Assets/WeeAds/.
//   2. Ajoute le composant WeeAdsClient à un GameObject persistant et colle ta
//      clé de placement "Application" (wa_live_…).
//   3. Récupère une pub puis reporte l'impression quand elle est affichée :
//
//      WeeAdsClient.Instance.FetchAd(ad => {
//          if (ad == null) return;                 // pas de campagne dispo
//          myHeadlineText.text = ad.headline;      // affiche ta pub (UI à toi)
//          myCtaButton.onClick.AddListener(() => Application.OpenURL(ad.trackedUrl));
//          WeeAdsClient.Instance.ReportImpression(ad.campaignId);
//      });

using System;
using System.Collections;
using UnityEngine;
using UnityEngine.Networking;

namespace WeeAds
{
    [Serializable]
    public class WeeAdsAd
    {
        public string campaignId;
        public string type;
        public string headline;
        public string body;
        public string ctaText;
        public string trackedUrl;
    }

    [Serializable]
    internal class WeeAdsCampaignsResponse
    {
        public WeeAdsAd[] campaigns;
    }

    public class WeeAdsClient : MonoBehaviour
    {
        [Header("WeeAds — placement de type Application")]
        [Tooltip("Clé API du placement (wa_live_…), créée sur weeads.com")]
        public string apiKey = "wa_live_REMPLACE_MOI";
        public string apiUrl = "https://adnow-production.up.railway.app/api/v1";

        public static WeeAdsClient Instance { get; private set; }

        private string _visitorRef;
        private int _rotation;
        private WeeAdsAd[] _cache;
        private float _cacheAt = -999f;

        private void Awake()
        {
            if (Instance != null && Instance != this) { Destroy(gameObject); return; }
            Instance = this;
            DontDestroyOnLoad(gameObject);
            _visitorRef = PlayerPrefs.GetString("weeads_ref", "");
            if (string.IsNullOrEmpty(_visitorRef))
            {
                _visitorRef = "unity-" + Guid.NewGuid().ToString("N").Substring(0, 16);
                PlayerPrefs.SetString("weeads_ref", _visitorRef);
            }
            StartCoroutine(Ping());
        }

        /// <summary>Récupère la prochaine pub (rotation), null si aucune campagne.</summary>
        public void FetchAd(Action<WeeAdsAd> onResult)
        {
            StartCoroutine(FetchAdCoroutine(onResult));
        }

        /// <summary>À appeler quand la pub est réellement affichée à l'écran.</summary>
        public void ReportImpression(string campaignId)
        {
            string json = "{\"events\":[{\"campaignId\":\"" + campaignId + "\",\"ref\":\"" + _visitorRef + "\"}]}";
            StartCoroutine(Post("/impressions", json, null));
        }

        private IEnumerator FetchAdCoroutine(Action<WeeAdsAd> onResult)
        {
            // Cache 60 s : aligné sur le cache serving côté WeeAds.
            if (_cache == null || Time.realtimeSinceStartup - _cacheAt > 60f)
            {
                using (UnityWebRequest req = UnityWebRequest.Get(apiUrl + "/campaigns"))
                {
                    req.SetRequestHeader("Authorization", "Bearer " + apiKey);
                    yield return req.SendWebRequest();
                    if (req.result != UnityWebRequest.Result.Success)
                    {
                        Debug.LogWarning("[WeeAds] campaigns → " + req.error);
                        onResult?.Invoke(null);
                        yield break;
                    }
                    var parsed = JsonUtility.FromJson<WeeAdsCampaignsResponse>(req.downloadHandler.text);
                    _cache = parsed != null ? parsed.campaigns : null;
                    _cacheAt = Time.realtimeSinceStartup;
                }
            }

            if (_cache == null || _cache.Length == 0) { onResult?.Invoke(null); yield break; }
            onResult?.Invoke(_cache[_rotation++ % _cache.Length]);
        }

        private IEnumerator Ping()
        {
            yield return Post("/ping", "{\"version\":\"unity-" + Application.unityVersion + "\"}", null);
        }

        private IEnumerator Post(string path, string json, Action<bool> done)
        {
            using (UnityWebRequest req = new UnityWebRequest(apiUrl + path, "POST"))
            {
                byte[] body = System.Text.Encoding.UTF8.GetBytes(json);
                req.uploadHandler = new UploadHandlerRaw(body);
                req.downloadHandler = new DownloadHandlerBuffer();
                req.SetRequestHeader("Authorization", "Bearer " + apiKey);
                req.SetRequestHeader("Content-Type", "application/json");
                yield return req.SendWebRequest();
                done?.Invoke(req.result == UnityWebRequest.Result.Success);
            }
        }
    }
}
