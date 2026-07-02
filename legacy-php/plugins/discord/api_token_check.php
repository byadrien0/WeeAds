<?php

include $_SERVER['DOCUMENT_ROOT'] . '/includes/config.php';
include $_SERVER['DOCUMENT_ROOT'] . '/includes/api_tokens.php';

// Fonction pour générer une réponse XML
function generateXmlResponse($status, $message, $icon_url = null, $name = null)
{
    $xml = new SimpleXMLElement('<?xml version="1.0"?><response></response>');
    $xml->addChild('status', htmlspecialchars($status, ENT_QUOTES, 'UTF-8'));
    $xml->addChild('message', htmlspecialchars($message, ENT_QUOTES, 'UTF-8'));

    if ($icon_url !== null) {
        $xml->addChild('icon_url', htmlspecialchars($icon_url, ENT_QUOTES, 'UTF-8'));
    }
    if ($name !== null) {
        $xml->addChild('name', htmlspecialchars($name, ENT_QUOTES, 'UTF-8'));
    }

    header('Content-Type: application/xml');
    echo $xml->asXML();
    exit;
}

// Vérifier les paramètres
if (empty($_GET['token'])) {
    generateXmlResponse('error', 'Token non fourni.');
}
if (empty($_GET['guildId'])) {
    generateXmlResponse('error', 'GuildID non fourni.');
}

$token = htmlspecialchars($_GET['token'], ENT_QUOTES, 'UTF-8');
$guildId = htmlspecialchars($_GET['guildId'], ENT_QUOTES, 'UTF-8');

if (!isset($con)) {
    generateXmlResponse('error', 'Connexion à la base de données échouée.');
}

function verifyTokenDiscord($con, $token)
{
    $server_id_discord = null;
    $stmt = $con->prepare("SELECT id FROM servers_discord WHERE token = ?");
    $stmt->bind_param("s", $token);
    $stmt->execute();
    $stmt->bind_result($server_id_discord);
    $stmt->fetch();
    $stmt->close();
    return $server_id_discord;
}

function fetchDiscordServerDetails($server_id, $discordBotToken)
{
    $url = "https://discord.com/api/v10/guilds/$server_id";
    $headers = [
        "Authorization: Bot $discordBotToken",
        "Content-Type: application/json"
    ];

    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);

    $response = curl_exec($ch);
    $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    $default_logo_url = "https://archive.org/download/discordprofilepictures/discordblue.png";
    $server_name = 'Nom non disponible';

    if ($http_code === 200) {
        $data = json_decode($response, true);
        $server_name = $data['name'] ?? $server_name;

        if (!empty($data['icon'])) {
            $icon_url = "https://cdn.discordapp.com/icons/$server_id/{$data['icon']}.png";
        } else {
            $icon_url = $default_logo_url;
        }

        return [$icon_url, $server_name];
    }

    return [$default_logo_url, $server_name];
}

$server_id_discord = verifyTokenDiscord($con, $token);

if ($server_id_discord) {
    list($icon_url, $server_name) = fetchDiscordServerDetails($guildId, $discordBotToken);

    // Mettre à jour le server_id et la date d'activation
    $stmt = $con->prepare("UPDATE servers_discord SET server_id = ?, activate_date = NOW() WHERE id = ?");
    if (!$stmt) {
        generateXmlResponse('error', 'Erreur lors de la préparation de la requête.');
    }

    $stmt->bind_param('si', $guildId, $server_id_discord);
    if ($stmt->execute()) {
        $stmt->close();
        generateXmlResponse('success', 'Mise à jour réussie.', $icon_url, $server_name);
    } else {
        generateXmlResponse('error', 'Erreur lors de la mise à jour : ' . $stmt->error);
    }
} else {
    generateXmlResponse('error', 'Token invalide pour Discord.');
}

$con->close();

?>
