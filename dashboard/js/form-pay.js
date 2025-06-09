document.addEventListener("DOMContentLoaded", () => {
  // Fonction pour calculer le coût total
  function calculateTotalCost() {
    const cpm = parseFloat(document.getElementById("inputCPM").value) || 0;
    const impressions =
      parseInt(document.getElementById("inputImpressions").value, 10) || 0;
    const totalCostField = document.getElementById("totalCost");

    if (cpm > 0 && impressions > 0) {
      const cost = (cpm * impressions) / 1000;
      const totalCost = cost * 1.9; // Majoré de 90%
      totalCostField.value = totalCost.toFixed(2) + " €";
    } else {
      totalCostField.value = "Valeurs invalides";
    }
  }

  // Applique calculateTotalCost sur chaque changement de CPM ou impressions
  document
    .getElementById("inputCPM")
    .addEventListener("input", calculateTotalCost);
  document
    .getElementById("inputImpressions")
    .addEventListener("input", calculateTotalCost);

  // Affiche ou cache les champs de message selon la sélection Discord/Minecraft
  const discordCheckbox = document.getElementById("selectDiscord");
  if (discordCheckbox) {
    discordCheckbox.addEventListener("change", () => {
      const discordMessageContainer = document.getElementById(
        "discordMessageContainer"
      );
      discordMessageContainer.style.display = discordCheckbox.checked
        ? "block"
        : "none";
    });
  }

  const minecraftCheckbox = document.getElementById("selectMinecraft");
  if (minecraftCheckbox) {
    minecraftCheckbox.addEventListener("change", () => {
      const minecraftMessageContainer = document.getElementById(
        "minecraftMessageContainer"
      );
      minecraftMessageContainer.style.display = minecraftCheckbox.checked
        ? "block"
        : "none";
    });
  }

  // Gestion des boutons pour la navigation entre étapes
  [
    ["nextButton1", "wizard1"],
    ["prevButton2", "wizard2"],
    ["nextButton2", "wizard2"],
    ["prevButton3", "wizard3"],
    ["nextButton3", "wizard3"],
  ].forEach(([buttonId, tabId]) => {
    const button = document.getElementById(buttonId);
    if (button) {
      button.addEventListener("click", () => {
        if (buttonId.startsWith("next")) showNextStep(tabId);
        else showPrevStep(tabId);
      });
    }
  });

  // Fonction pour afficher l’étape suivante
  function showNextStep(currentTab) {
    const currentTabElement = document.querySelector(`#${currentTab}-tab`);
    if (!currentTabElement) {
      console.warn(`Onglet actuel introuvable: ${currentTab}`);
      return;
    }

    const nextTab = currentTabElement.nextElementSibling;
    if (nextTab && nextTab.getAttribute("role") === "tab") {
      const tab = new bootstrap.Tab(nextTab);
      tab.show();
    } else {
      console.warn("Aucun onglet suivant trouvé.");
    }
  }

  // Fonction pour afficher l’étape précédente
  function showPrevStep(currentTab) {
    const currentTabElement = document.querySelector(`#${currentTab}-tab`);
    if (!currentTabElement) {
      console.warn(`Onglet actuel introuvable: ${currentTab}`);
      return;
    }

    const prevTab = currentTabElement.previousElementSibling;
    if (prevTab && prevTab.getAttribute("role") === "tab") {
      const tab = new bootstrap.Tab(prevTab);
      tab.show();
    } else {
      console.warn("Aucun onglet précédent trouvé.");
    }
  }

  // Calcul initial au chargement
  calculateTotalCost();
});
