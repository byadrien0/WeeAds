<?php
include $_SERVER['DOCUMENT_ROOT'] . '/includes/config.php';

// Vérification utilisateur connecté
if (!isset($_SESSION['user_id'])) {
    header("Location: /index.php");
    exit();
}

// Vérification des données POST, sans inclure logo_url comme champ requis
$required_fields = ['campaign_name', 'diff_per_hour', 'link_to', 'objectif_cpv', 'impression_total', 'campaign_description', 'campaign_start_date'];
foreach ($required_fields as $field) {
    if (empty($_POST[$field])) {
        addNotification($con, $user_id, "Le champ '$field' est requis.", "Erreur", $no_connect_user_id, $no_connect_ip);
        header("Location: /dashboard/");
        exit();
    }
}

// Vérification spécifique pour le logo (fichier ou URL)
if (empty($_POST['logo_url']) && !isset($_FILES['logo_file']) && $_FILES['logo_file']['error'] !== UPLOAD_ERR_OK) {
    addNotification($con, $user_id, "Le logo est requis.", "Erreur", $no_connect_user_id, $no_connect_ip);
    header("Location: /dashboard/");
    exit();
}

// Nettoyage et validation
$campaign_name = htmlspecialchars($_POST['campaign_name']);
$logoPath = filter_var($_POST['logo_url'], FILTER_SANITIZE_URL);
$diff_per_hour = (int) $_POST['diff_per_hour'];
$link_to = filter_var($_POST['link_to'], FILTER_SANITIZE_URL);
$objectif_cpv = floatval($_POST['objectif_cpv']);
$impression_total = (int) $_POST['impression_total'];
$campaign_description = htmlspecialchars($_POST['campaign_description']);
$date_debut = htmlspecialchars($_POST['campaign_start_date']);

// Vérification de l'état de la case Discord, Minecraft et Twitch
$app_discord = isset($_POST['app_discord']) ? 'yes' : 'no';
$chat_msg_discord = isset($_POST['chat_msg_discord']) ? $_POST['chat_msg_discord'] : null;

$app_minecraft = isset($_POST['app_minecraft']) ? 'yes' : 'no';
$chat_msg_minecraft = isset($_POST['chat_msg_minecraft']) ? $_POST['chat_msg_minecraft'] : null;

$app_twitch = isset($_POST['app_twitch']) ? 'yes' : 'no';
$chat_msg_twitch = isset($_POST['chat_msg_twitch']) ? $_POST['chat_msg_twitch'] : null;

// Validation supplémentaire : Si app_discord est coché, chat_msg_discord doit être rempli
if ($app_discord === 'yes' && empty($chat_msg_discord)) {
    addNotification($con, $user_id, "Le message de chat Discord est requis lorsque Discord est sélectionné.", "Erreur", $no_connect_user_id, $no_connect_ip);
    header("Location: /dashboard/");
    exit();
}

// Validation supplémentaire : Si app_minecraft est coché, chat_msg_minecraft doit être rempli
if ($app_minecraft === 'yes' && empty($chat_msg_minecraft)) {
    addNotification($con, $user_id, "Le message de chat Minecraft est requis lorsque Minecraft est sélectionné.", "Erreur", $no_connect_user_id, $no_connect_ip);
    header("Location: /dashboard/");
    exit();
}

// Validation supplémentaire : Si app_twitch est coché, chat_msg_twitch doit être rempli
if ($app_twitch === 'yes' && empty($chat_msg_twitch)) {
    addNotification($con, $user_id, "Le message de chat Twitch est requis lorsque Twitch est sélectionné.", "Erreur", $no_connect_user_id, $no_connect_ip);
    header("Location: /dashboard/");
    exit();
}

// Exemple : calcul du budget final basé sur le CPM (objectif_cpv) et le nombre d'impressions
$base_cost = ($objectif_cpv * $impression_total) / 1000; // Coût initial
$budget = $base_cost * 1.9; // Majoration 90% identique au script JS

// Gestion de l'upload du fichier logo
$uploadDir = $_SERVER['DOCUMENT_ROOT'] . '/dashboard/img/campaigns/';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

if (isset($_FILES['logo_file']) && $_FILES['logo_file']['error'] === UPLOAD_ERR_OK) {
    $fileTmpPath = $_FILES['logo_file']['tmp_name'];
    $fileName = $_FILES['logo_file']['name'];
    $fileSize = $_FILES['logo_file']['size'];
    $fileType = $_FILES['logo_file']['type'];
    $fileExt = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));

    $allowedExts = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
    if (!in_array($fileExt, $allowedExts)) {
        addNotification($con, $user_id, "Format d'image non autorisé.", "Erreur", $no_connect_user_id, $no_connect_ip);
        header("Location: /dashboard/");
        exit();
    }

    $newFileName = uniqid('logo_', true) . '.' . $fileExt;
    $destPath = $uploadDir . $newFileName;

    if (!move_uploaded_file($fileTmpPath, $destPath)) {
        addNotification($con, $user_id, "Échec de l'enregistrement du logo.", "Erreur", $no_connect_user_id, $no_connect_ip);
        header("Location: /dashboard/");
        exit();
    }

    // Stocker le chemin relatif dans la BDD
    $logoPath = '/dashboard/img/campaigns/' . $newFileName;

} else {
    addNotification($con, $user_id, "Le fichier logo est requis.", "Erreur", $no_connect_user_id, $no_connect_ip);
    header("Location: /dashboard/");
    exit();
}

$token = generateRandomToken(11);

// Insertion dans la table campaigns
$sql = "INSERT INTO campaigns (nom, logo_url, diff_per_hour, link_to, users_id, date_debut, budget, objectif_cpv, impression_total, description, link_code, app_discord, chat_msg_discord, app_minecraft, chat_msg_minecraft, app_twitch, chat_msg_twitch)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

$stmt = $con->prepare($sql);
if ($stmt === false) {
    addNotification($con, $user_id, "Erreur de préparation SQL : " . htmlspecialchars($con->error), "Erreur", $no_connect_user_id, $no_connect_ip);
    header("Location: /dashboard/");
    exit();
}

$stmt->bind_param(
    'ssisisdisssssssss',
    $campaign_name,
    $logoPath,
    $diff_per_hour,
    $link_to,
    $user_id,
    $date_debut,
    $budget,
    $objectif_cpv,
    $impression_total,
    $campaign_description,
    $token,
    $app_discord,
    $chat_msg_discord,
    $app_minecraft,
    $chat_msg_minecraft,
    $app_twitch,
    $chat_msg_twitch
);

if ($stmt->execute()) {

    // Récupérer l'ID de la campagne nouvellement créée
    $campaign_id = $stmt->insert_id;

    // Insertion dans la table purchase pour préparer la facture
    $purchase_sql = "INSERT INTO purchase (user_id, purchase_date, category, price, payment_status, purchase_item_id) VALUES (?, NOW(), ?, ?, 'pending', ?)";
    $purchase_stmt = $con->prepare($purchase_sql);
    if ($purchase_stmt) {
        $category = 'campaign';
        $purchase_stmt->bind_param('isds', $user_id, $category, $budget, $campaign_id);
        $purchase_stmt->execute();
        $purchase_stmt->close();
    } else {
        addNotification($con, $user_id, "Erreur lors de la préparation de la facture : " . htmlspecialchars($con->error), "Erreur", $no_connect_user_id, $no_connect_ip);
    }

    addNotification($con, $user_id, "Campagne ajoutée avec succès.", "Succès", $no_connect_user_id, $no_connect_ip);
    header("Location: /dashboard/z-campaigns/campaigns-list.php");
    exit();
} else {
    addNotification($con, $user_id, "Erreur lors de l'enregistrement : " . htmlspecialchars($stmt->error), "Erreur", $no_connect_user_id, $no_connect_ip);
    header("Location: /dashboard/");
    exit();
}

$stmt->close();
$con->close();

?>