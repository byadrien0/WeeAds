<?php
include $_SERVER['DOCUMENT_ROOT'] . '/includes/config.php';

// Config Twitch
$clientId = '3qu037yq4ngcalybtvfe2nc0qk9qjb';
$clientSecret = '6je7fsysyj14chao2jk31u67g466gh';
$redirectUri = 'https://adnow.online/dashboard/z-account/oauth.php';

// Vérifie que l'utilisateur est connecté à ton site
if (!isset($_SESSION['user_id'])) {
    header("Location: /index.php");
    exit();
}

// 1. Si pas de code dans l'URL, redirige vers Twitch pour autorisation
if (!isset($_GET['code'])) {
    $state = bin2hex(random_bytes(16)); // protection CSRF
    $_SESSION['oauth2state'] = $state;

    $params = http_build_query([
        'client_id' => $clientId,
        'redirect_uri' => $redirectUri,
        'response_type' => 'code',
        'scope' => 'user:read:email',
        'state' => $state,
        'force_verify' => 'true',
    ]);
    header("Location: https://id.twitch.tv/oauth2/authorize?$params");
    exit();
}

// 2. Vérifie le state pour éviter attaque CSRF
if (!isset($_GET['state']) || $_GET['state'] !== $_SESSION['oauth2state']) {
    addNotification($con, $_SESSION['user_id'], "Erreur de sécurité (state invalide).", "Erreur");
    header("Location: /dashboard/z-account/add-server.php");
    exit();
}
unset($_SESSION['oauth2state']);

// 3. Récupère le code Twitch
$code = $_GET['code'];

// 4. Échange le code contre un token (requête POST vers Twitch)
$postFields = http_build_query([
    'client_id' => $clientId,
    'client_secret' => $clientSecret,
    'code' => $code,
    'grant_type' => 'authorization_code',
    'redirect_uri' => $redirectUri,
]);

$ch = curl_init('https://id.twitch.tv/oauth2/token');
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, $postFields);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$response = curl_exec($ch);
curl_close($ch);

if (!$response) {
    addNotification($con, $_SESSION['user_id'], "Erreur : impossible de récupérer le token Twitch.", "Erreur");
    header("Location: /dashboard/z-account/add-server.php");
    exit();
}

$data = json_decode($response, true);

if (!isset($data['access_token'])) {
    addNotification($con, $_SESSION['user_id'], "Erreur : token Twitch invalide.", "Erreur");
    header("Location: /dashboard/z-account/add-server.php");
    exit();
}

$accessToken = $data['access_token'];

// 5. Récupère les infos utilisateur Twitch avec ce token
$ch = curl_init('https://api.twitch.tv/helix/users');
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    "Authorization: Bearer $accessToken",
    "Client-Id: $clientId"
]);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$userResponse = curl_exec($ch);
curl_close($ch);

if (!$userResponse) {
    addNotification($con, $_SESSION['user_id'], "Erreur : impossible de récupérer les infos Twitch.", "Erreur");
    header("Location: /dashboard/z-account/add-server.php");
    exit();
}

$userInfo = json_decode($userResponse, true);

if (empty($userInfo['data'][0])) {
    addNotification($con, $_SESSION['user_id'], "Erreur : données utilisateur Twitch invalides.", "Erreur");
    header("Location: /dashboard/z-account/add-server.php");
    exit();
}

$twitchUser = $userInfo['data'][0];

// Variables utilisateur
$twitch_id = (int) $twitchUser['id'];
$token = $accessToken;
$email = $twitchUser['email'];
$user_id = $_SESSION['user_id'];

// --- VERIFICATION 1 : Est-ce que l'utilisateur a déjà un compte Twitch lié ?
$stmtCheckUser = $con->prepare("SELECT twitch_id FROM servers_twitch WHERE user_id = ?");
if (!$stmtCheckUser) {
    addNotification($con, $user_id, "Erreur préparation vérification compte Twitch lié par utilisateur : " . $con->error, "Erreur");
    header("Location: /dashboard/z-account/add-server.php");
    exit();
}
$stmtCheckUser->bind_param("i", $user_id);
$stmtCheckUser->execute();
$stmtCheckUser->store_result();
if ($stmtCheckUser->num_rows > 0) {
    addNotification($con, $user_id, "Vous avez déjà un compte Twitch lié. Impossible d'en ajouter un autre.", "Erreur");
    $stmtCheckUser->close();
    header("Location: /dashboard/z-account/add-server.php");
    exit();
}
$stmtCheckUser->close();

// --- VERIFICATION 2 : Est-ce que ce twitch_id est déjà lié à un autre user_id différent ?
$stmtCheckTwitch = $con->prepare("SELECT user_id FROM servers_twitch WHERE twitch_id = ?");
if (!$stmtCheckTwitch) {
    addNotification($con, $user_id, "Erreur préparation vérification twitch_id unique : " . $con->error, "Erreur");
    header("Location: /dashboard/z-account/add-server.php");
    exit();
}
$stmtCheckTwitch->bind_param("i", $twitch_id);
$stmtCheckTwitch->execute();
$stmtCheckTwitch->store_result();
if ($stmtCheckTwitch->num_rows > 0) {
    // Récupérer l'user_id lié pour la notification
    $stmtCheckTwitch->bind_result($existingUserId);
    $stmtCheckTwitch->fetch();
    if ($existingUserId !== $user_id) {
        addNotification($con, $user_id, "Ce compte Twitch est déjà lié à un autre utilisateur.", "Erreur");
        $stmtCheckTwitch->close();
        header("Location: /dashboard/z-account/add-server.php");
        exit();
    }
}
$stmtCheckTwitch->close();

// Récupérer la langue via l'API streams (optionnel)
$ch = curl_init('https://api.twitch.tv/helix/streams?user_id=' . $twitch_id);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    "Authorization: Bearer $accessToken",
    "Client-Id: $clientId"
]);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$streamResponse = curl_exec($ch);
curl_close($ch);

$streamInfo = json_decode($streamResponse, true);
$language = null;
if (!empty($streamInfo['data'][0]['language'])) {
    $language = $streamInfo['data'][0]['language'];
}

// Préparation de la requête d'insertion
$stmt = $con->prepare("
    INSERT INTO servers_twitch
    (twitch_id, token, broadcaster_type, email, user_id)
    VALUES (?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
        token = VALUES(token),
        broadcaster_type = VALUES(broadcaster_type),
        email = VALUES(email)
");


if (!$stmt) {
    addNotification($con, $user_id, "Erreur lors de la préparation de la requête : " . $con->error, "Erreur");
    header("Location: /dashboard/z-account/add-server.php");
    exit();
}

$stmt->bind_param(
    "isssi",
    $twitch_id,
    $token,
    $broadcaster_type,
    $email,
    $user_id
);

if (!$stmt->execute()) {
    addNotification($con, $user_id, "Erreur lors de l'insertion en base : " . $stmt->error, "Erreur");
    header("Location: /dashboard/z-account/add-server.php");
    exit();
}

$stmt->close();

addNotification($con, $user_id, "Bravo, compte Twitch lié avec succès.", "Succès");
header("Location: /dashboard/z-account/add-server.php");
exit();
