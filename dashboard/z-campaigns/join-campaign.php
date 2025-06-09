<?php
include $_SERVER['DOCUMENT_ROOT'] . '/includes/config.php';

error_reporting(-1);
ini_set('display_errors', '1');
ini_set('error_reporting', E_ALL);

// Vérifier si l'utilisateur est authentifié
if (!isset($_SESSION['user_id'])) {
    addNotification($con, null, "Accès non autorisé : utilisateur non connecté.", "Erreur", $no_connect_user_id, $no_connect_ip);
    header("Location: /index.php");
    exit();
}

$user_id = $_SESSION['user_id'];

// Vérifier si le paramètre 'app' est défini et valide
if (!isset($_GET['app'])) {
    addNotification($con, $user_id, "Paramètre 'app' manquant.", "Erreur", $no_connect_user_id, $no_connect_ip);
    header("Location: /dashboard/");
    exit();
}

$app_type = $_GET['app'];
if (!in_array($app_type, ['minecraft', 'discord', 'twitch'])) {
    addNotification($con, $user_id, "Type d'application invalide. Seuls 'minecraft', 'discord' ou 'twitch' sont autorisés.", "Erreur", $no_connect_user_id, $no_connect_ip);
    header("Location: /dashboard/");
    exit();
}

// Vérifier si le paramètre 'server_id' est présent
if (!isset($_GET['server_id']) || !is_numeric($_GET['server_id'])) {
    addNotification($con, $user_id, "Identifiant du serveur manquant ou invalide.", "Erreur", $no_connect_user_id, $no_connect_ip);
    header("Location: /dashboard/");
    exit();
}
$server_id = (int) $_GET['server_id'];

// Vérifier si le serveur appartient à l'utilisateur
switch ($app_type) {
    case 'minecraft':
        $sql_check_server = "SELECT id FROM servers_minecraft WHERE id = ? AND user_id = ?";
        break;
    case 'discord':
        $sql_check_server = "SELECT id FROM servers_discord WHERE id = ? AND user_id = ?";
        break;
    case 'twitch':
        $sql_check_server = "SELECT id FROM servers_twitch WHERE id = ? AND user_id = ?";
        break;
    default:
        addNotification($con, $user_id, "Type d'application non pris en charge.", "Erreur", $no_connect_user_id, $no_connect_ip);
        header("Location: /dashboard/");
        exit();
}

$stmt_check_server = $con->prepare($sql_check_server);
if (!$stmt_check_server) {
    addNotification($con, $user_id, "Erreur de préparation de la requête pour vérifier le serveur.", "Erreur", $no_connect_user_id, $no_connect_ip);
    header("Location: /dashboard/");
    exit();
}
$stmt_check_server->bind_param("ii", $server_id, $user_id);
$stmt_check_server->execute();
$stmt_check_server->store_result();

if ($stmt_check_server->num_rows === 0) {
    $stmt_check_server->close();
    addNotification($con, $user_id, "Le serveur sélectionné n'existe pas ou ne vous appartient pas.", "Erreur", $no_connect_user_id, $no_connect_ip);
    header("Location: /dashboard/");
    exit();
}
$stmt_check_server->close();

// Vérification de l'existence de la campagne
if (!isset($_GET['campagne']) || !is_numeric($_GET['campagne'])) {
    addNotification($con, $user_id, "ID de campagne manquant ou invalide.", "Erreur", $no_connect_user_id, $no_connect_ip);
    header("Location: /dashboard/");
    exit();
}

$campaign_id = (int) $_GET['campagne'];

$verif = "
    SELECT c.campaign_id, c.date_debut, c.status, c.impression_total,
           COALESCE(SUM(d.diffusion_id), 0) AS impressions_realisees,
           c.users_id AS creator_id
    FROM campaigns c
    LEFT JOIN campaigns_diffusions d ON c.campaign_id = d.campaigns_id
    WHERE c.campaign_id = ?
    GROUP BY c.campaign_id, c.date_debut, c.impression_total, c.status, c.users_id
";

$find_campaign = $con->prepare($verif);
if (!$find_campaign) {
    addNotification($con, $user_id, "Erreur de préparation de la requête pour trouver la campagne.", "Erreur", $no_connect_user_id, $no_connect_ip);
    header("Location: /dashboard/");
    exit();
}

$find_campaign->bind_param("i", $campaign_id);
$find_campaign->execute();
$find_campaign->store_result();

if ($find_campaign->num_rows === 0) {
    $find_campaign->close();
    addNotification($con, $user_id, "La campagne n'existe pas.", "Erreur", $no_connect_user_id, $no_connect_ip);
    header("Location: /dashboard/");
    exit();
}

$find_campaign->bind_result($campaign_id, $date_debut, $status, $impression_total, $impressions_realisees, $creator_id);
$find_campaign->fetch();
$find_campaign->close();

if ($creator_id == $user_id) {
    addNotification($con, $user_id, "Vous ne pouvez pas rejoindre votre propre campagne.", "Erreur", $no_connect_user_id, $no_connect_ip);
    header("Location: /dashboard/");
    exit();
}

if (!$date_debut || strtotime($date_debut) > time()) {
    addNotification($con, $user_id, "La campagne n'a pas encore commencé.", "Erreur", $no_connect_user_id, $no_connect_ip);
    header("Location: /dashboard/");
    exit();
}

$impressions_restantes = $impression_total - $impressions_realisees;
if ($impressions_restantes <= 0) {
    addNotification($con, $user_id, "La campagne est terminée, vous ne pouvez pas la rejoindre.", "Erreur", $no_connect_user_id, $no_connect_ip);
    header("Location: /dashboard/");
    exit();
}

// Vérifier si la campagne est déjà associée au serveur
$sql_check_existing = "SELECT diffusion_id FROM campaigns_diffusions WHERE campaigns_id = ? AND server_id = ? AND app = ?";
$stmt_check_existing = $con->prepare($sql_check_existing);
if (!$stmt_check_existing) {
    addNotification($con, $user_id, "Erreur de préparation de la requête de vérification d'association existante.", "Erreur", $no_connect_user_id, $no_connect_ip);
    header("Location: /dashboard/");
    exit();
}

$stmt_check_existing->bind_param("iis", $campaign_id, $server_id, $app_type);
$stmt_check_existing->execute();
$stmt_check_existing->store_result();

if ($stmt_check_existing->num_rows > 0) {
    $stmt_check_existing->close();
    addNotification($con, $user_id, "La campagne est déjà associée à ce serveur.", "Erreur", $no_connect_user_id, $no_connect_ip);
    header("Location: /dashboard/");
    exit();
}
$stmt_check_existing->close();

// Ajouter la campagne au serveur
$sql_insert = "INSERT INTO campaigns_diffusions (campaigns_id, server_id, app) VALUES (?, ?, ?)";
$stmt_insert = $con->prepare($sql_insert);
if (!$stmt_insert) {
    addNotification($con, $user_id, "Erreur de préparation de l'insertion de la campagne.", "Erreur", $no_connect_user_id, $no_connect_ip);
    header("Location: /dashboard/");
    exit();
}

$stmt_insert->bind_param("iis", $campaign_id, $server_id, $app_type);
if ($stmt_insert->execute()) {
    addNotification($con, $user_id, "La campagne a été ajoutée avec succès au serveur sélectionné.", "Succès", $no_connect_user_id, $no_connect_ip);
} else {
    addNotification($con, $user_id, "Erreur lors de l'insertion de la campagne dans la base de données.", "Erreur", $no_connect_user_id, $no_connect_ip);
}
$stmt_insert->close();

header("Location: /dashboard/");
exit();

$con->close();
?>