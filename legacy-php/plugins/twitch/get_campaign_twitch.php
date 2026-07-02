<?php

include $_SERVER['DOCUMENT_ROOT'] . '/includes/config.php';

// Fonction de réponse XML
function generateXmlResponse($status, $message = '')
{
    $xml = new SimpleXMLElement('<?xml version="1.0"?><response></response>');
    $xml->addAttribute('status', $status);
    if (!empty($message)) {
        $xml->addChild('message', htmlspecialchars($message, ENT_XML1, 'UTF-8'));
    }
    header('Content-Type: text/xml');
    echo $xml->asXML();
    exit;
}

// Fonction pour envoyer un message dans le chat Twitch
function sendTwitchChatMessage($nickname, $oauth_token, $channel, $message)
{
    $server = 'irc.chat.twitch.tv';
    $port = 6667;

    $socket = fsockopen($server, $port, $errno, $errstr, 30);
    if (!$socket) {
        error_log("Erreur de connexion IRC : $errstr ($errno)");
        return false;
    }

    fputs($socket, "PASS $oauth_token\r\n");
    fputs($socket, "NICK $nickname\r\n");
    fputs($socket, "JOIN $channel\r\n");
    sleep(1);
    fputs($socket, "PRIVMSG $channel :$message\r\n");
    fclose($socket);
    return true;
}

// Vérifie si le token est présent
if (!isset($_GET['token'])) {
    generateXmlResponse('error', 'Token non fourni.');
}

$token = htmlspecialchars($_GET['token'], ENT_QUOTES, 'UTF-8');

// Vérifie la connexion à la BDD
if ($con->connect_error) {
    generateXmlResponse('error', 'Connexion à la base de données échouée.');
}

// Recherche du serveur Twitch
$stmt = $con->prepare("SELECT id, email FROM servers_twitch WHERE token = ?");
$stmt->bind_param("s", $token);
$stmt->execute();
$stmt->bind_result($server_id, $server_email);
$stmt->fetch();
$stmt->close();

if (empty($server_id)) {
    generateXmlResponse('error', 'Serveur Twitch introuvable ou token invalide.');
}

// Vérifie si le serveur est lié à une campagne
$stmt = $con->prepare("SELECT COUNT(*) FROM campaigns_diffusions WHERE server_id = ?");
$stmt->bind_param("i", $server_id);
$stmt->execute();
$stmt->bind_result($count);
$stmt->fetch();
$stmt->close();

if ($count == 0) {
    generateXmlResponse('no-campaigns', 'Le serveur Twitch n\'est lié à aucune campagne.');
}

// Recherche de campagne active et valide
$sql = "
    SELECT 
        c.*,
        COALESCE(imp.impressions_total, 0) AS impressions_realisees,
        CASE 
            WHEN c.date_debut > NOW() THEN 'not start' 
            WHEN c.impression_total - COALESCE(imp.impressions_total, 0) <= 0 THEN 'finish'
            ELSE 'start' 
        END AS campagne_info,
        CASE 
            WHEN c.date_debut > NOW() THEN DATEDIFF(c.date_debut, NOW())  
            WHEN c.impression_total - COALESCE(imp.impressions_total, 0) <= 0 THEN -1  
            ELSE 0  
        END AS days_remaining,
        c.impression_total - COALESCE(imp.impressions_total, 0) AS impressions_restantes,
        c.chat_msg_twitch AS chat_msg_twitch,
        CASE 
            WHEN EXISTS (
                SELECT 1 
                FROM campaigns_messages cm 
                WHERE cm.campaign_id = c.campaign_id 
                AND cm.server_id = ?
                AND cm.created_at > NOW() - INTERVAL (60 / c.diff_per_hour) MINUTE
            ) THEN 'non valide'
            ELSE 'valide'
        END AS validation_status
    FROM 
        campaigns c
        INNER JOIN campaigns_diffusions cd ON cd.campaigns_id = c.campaign_id AND cd.server_id = ?
        LEFT JOIN (
            SELECT campaign_id, COUNT(*) AS impressions_total
            FROM campaigns_impression
            WHERE server_id = ?
            GROUP BY campaign_id
        ) AS imp ON c.campaign_id = imp.campaign_id
    WHERE 
        cd.server_id = ? AND c.status = 'show'
    HAVING 
        validation_status = 'valide'
    ORDER BY 
        FIELD(campagne_info, 'start', 'not start', 'finish'),
        days_remaining ASC,
        impressions_restantes ASC
    LIMIT 1;
";

$stmt = $con->prepare($sql);
$stmt->bind_param("iiii", $server_id, $server_id, $server_id, $server_id);
$stmt->execute();
$result = $stmt->get_result();

$xml = new SimpleXMLElement('<campaigns/>');

if ($result->num_rows > 0) {
    $row = $result->fetch_assoc();

    // Enregistre impression
    $stmtInsert = $con->prepare("INSERT INTO campaigns_impression (pseudonyme, server_id, campaign_id, app, created_at) VALUES ('', ?, ?, 'twitch', NOW())");
    $stmtInsert->bind_param("ii", $server_id, $row['campaign_id']);
    $stmtInsert->execute();
    $stmtInsert->close();

    // Enregistre message
    $stmtMsg = $con->prepare("INSERT INTO campaigns_messages (campaign_id, server_id, app) VALUES (?, ?, 'twitch')");
    $stmtMsg->bind_param("ii", $row['campaign_id'], $server_id);
    $stmtMsg->execute();
    $stmtMsg->close();

    // Construction du message
    $url = "https://adnow.online/?s={$server_id}&c={$row['link_code']}";
    $message = $row['chat_msg_twitch'] . ' ' . $url;

    // Envoi dans le chat Twitch
    $nickname = 'byadrien__';
    $oauth_token = 'oauth:zpcvzy3eqiwi9552wydkls9t0hkvl6';
    $channel = '#' . $nickname;

    sendTwitchChatMessage($nickname, $oauth_token, $channel, $message);

    // Ajout au XML
    $campaign = $xml->addChild('campaign');
    $campaign->addChild('campaign_id', $row['campaign_id']);
    $campaign->addChild('server_id', $server_id);
    $campaign->addChild('server_email', htmlspecialchars($server_email, ENT_XML1, 'UTF-8'));
    $campaign->addChild('campagne_info', $row['campagne_info']);
    $campaign->addChild('days_remaining', $row['days_remaining']);
    $campaign->addChild('validation_status', $row['validation_status']);
    $campaign->addChild('impressions_restantes', $row['impressions_restantes']);
    $campaign->addChild('link_to', $row['link_to']);
    $campaign->addChild('link_code', $row['link_code']);
    $campaign->addChild('chat_msg_twitch', htmlspecialchars($message, ENT_XML1, 'UTF-8'));

} else {
    $xml->addAttribute('status', 'no-campaigns');
    $xml->addAttribute('message', 'Aucune campagne disponible.');
}

$stmt->close();
$con->close();

header('Content-Type: text/xml');
echo $xml->asXML();

?>