# Adnow pour Unity (bêta)

Client C# minimal (UnityWebRequest, aucune dépendance) pour afficher des
campagnes Adnow dans ton jeu et être rémunéré à l'impression.

## Installation

1. Crée un placement **Application** sur [adnow.online](https://adnow.online) → clé `adn_live_…`.
2. Copie `AdnowClient.cs` dans `Assets/Adnow/`.
3. Ajoute le composant `AdnowClient` à un GameObject persistant, colle ta clé.
4. Dans ton code :

```csharp
AdnowClient.Instance.FetchAd(ad => {
    if (ad == null) return;
    headlineText.text = ad.headline;
    bodyText.text = ad.body;
    ctaButton.onClick.AddListener(() => Application.OpenURL(ad.trackedUrl));
    AdnowClient.Instance.ReportImpression(ad.campaignId);  // pub affichée
});
```

Le rendu est libre (ton UI) — Adnow gère rotation, capping, anti-fraude et
facturation. Unity 2019.4+.
