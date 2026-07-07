# WeeAds pour Unity (bêta)

Client C# minimal (UnityWebRequest, aucune dépendance) pour afficher des
campagnes WeeAds dans ton jeu et être rémunéré à l'impression.

## Installation

1. Crée un placement **Application** sur [weeads.com](https://adnow-production.up.railway.app) → clé `wa_live_…`.
2. Copie `WeeAdsClient.cs` dans `Assets/WeeAds/`.
3. Ajoute le composant `WeeAdsClient` à un GameObject persistant, colle ta clé.
4. Dans ton code :

```csharp
WeeAdsClient.Instance.FetchAd(ad => {
    if (ad == null) return;
    headlineText.text = ad.headline;
    bodyText.text = ad.body;
    ctaButton.onClick.AddListener(() => Application.OpenURL(ad.trackedUrl));
    WeeAdsClient.Instance.ReportImpression(ad.campaignId);  // pub affichée
});
```

Le rendu est libre (ton UI) — WeeAds gère rotation, capping, anti-fraude et
facturation. Unity 2019.4+.
