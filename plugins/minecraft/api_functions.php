<?php

function verifyTokenMinecraft($con, $token)
{
    $stmt = $con->prepare("SELECT id FROM servers_minecraft WHERE token = ?");
    $stmt->bind_param("s", $token);
    $stmt->execute();
    $stmt->bind_result($server_id_minecraft);
    $stmt->fetch();
    $stmt->close();
    return $server_id_minecraft;
}

// Fonction pour convertir un tableau en XML
function array_to_xml($data, &$xml_data)
{
    foreach ($data as $key => $value) {
        if (is_array($value)) {
            if (is_numeric($key)) {
                $key = 'item' . $key; // S'assurer que les clés numériques sont traitées correctement
            }
            $subnode = $xml_data->addChild($key);
            array_to_xml($value, $subnode);
        } else {
            $xml_data->addChild("$key", htmlspecialchars("$value"));
        }
    }
}

/**
 * Récupère l'icône d'un serveur Minecraft (via mcsrvstat.us) si le serveur est en ligne.
 * Sauvegarde l'image localement et retourne son nom (ou chemin relatif).
 *
 * @param string $ip Adresse IP ou hostname du serveur Minecraft.
 * @param int $port Port du serveur Minecraft (par défaut : 25565).
 * @return string|null Nom du fichier image (ex: a1b2c3.png), ou null si pas d'icône ou serveur hors ligne.
 */
function importMinecraftServerIcon(string $ip, int $port = 25565): ?string
{
    // 1. Construire l’URL de l’API
    $url = "https://api.mcsrvstat.us/2/{$ip}:{$port}";

    // 2. Requête vers l’API avec cURL
    $ch = curl_init();
    curl_setopt_array($ch, [
        CURLOPT_URL => $url,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 10,
        CURLOPT_FAILONERROR => false
    ]);

    $response = curl_exec($ch);
    curl_close($ch);

    // 3. Vérifier si réponse obtenue
    if (!$response) {
        error_log("Aucune réponse de l'API mcsrvstat.us pour $ip:$port");
        return null;
    }

    // 4. Décoder la réponse JSON
    $data = json_decode($response, true);

    if (!is_array($data) || empty($data['online'])) {
        // Serveur hors ligne ou mauvaise réponse
        return null;
    }

    // 5. Vérifier si une icône est présente
    if (!isset($data['icon']) || empty($data['icon'])) {
        return null;
    }

    // 6. Nettoyer et décoder l'image base64
    $base64Data = preg_replace('#^data:image/\w+;base64,#i', '', $data['icon']);
    $imageData = base64_decode($base64Data);

    if ($imageData === false) {
        error_log("Impossible de décoder l'image pour le serveur $ip:$port");
        return null;
    }

    // 7. Déterminer où enregistrer l'image
    $fileName = md5($ip . ':' . $port) . '.png'; // nom unique basé sur IP + port
    $uploadDir = $_SERVER['DOCUMENT_ROOT'] . '/dashboard/img/servers/';
    $filePath = $uploadDir . $fileName;

    // 8. S'assurer que le dossier existe
    if (!is_dir($uploadDir)) {
        if (!mkdir($uploadDir, 0755, true)) {
            error_log("Impossible de créer le dossier de destination : $uploadDir");
            return null;
        }
    }

    // 9. Enregistrer le fichier
    $saved = file_put_contents($filePath, $imageData);
    if ($saved === false) {
        error_log("Erreur lors de l'enregistrement de l'image : $filePath");
        return null;
    }

    // 10. Retourner le nom du fichier (ou chemin relatif si tu veux)
    return $fileName;
}


function getServerInfo($con, $token)
{
    // Préparer et exécuter la requête pour récupérer les adresses IP et les ports
    $sql_servers = "SELECT adresse_ip, port FROM servers_minecraft WHERE token = ?";
    $stmt_servers = $con->prepare($sql_servers);
    $stmt_servers->bind_param('s', $token);
    $stmt_servers->execute();
    $result_servers = $stmt_servers->get_result();

    $serversInfo = []; // Tableau pour stocker les informations des serveurs

    if ($result_servers->num_rows > 0) {
        while ($row_servers = $result_servers->fetch_assoc()) {
            $host = $row_servers['adresse_ip'];
            $port = $row_servers['port'];

            // Vérifie si le port est défini et non nul
            if (!empty($port)) {
                // Si le port est défini, on l'ajoute à l'URL avec les deux points
                $url = "https://api.mcsrvstat.us/2/$host:$port";
            } else {
                // Si le port n'est pas défini, on n'ajoute pas les deux points
                $url = "https://api.mcsrvstat.us/2/$host";
            }

            // Initialiser cURL
            $ch = curl_init();
            curl_setopt($ch, CURLOPT_URL, $url);
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);

            // Exécuter la requête cURL
            $response = curl_exec($ch);

            // Vérifier les erreurs
            if ($response === FALSE) {
                echo 'Erreur cURL pour le serveur ' . htmlspecialchars($host) . ':' . htmlspecialchars($port) . ' : ' . curl_error($ch) . '<br>';
                curl_close($ch);
                continue;
            }

            // Fermer cURL
            curl_close($ch);

            // Convertir la réponse JSON en tableau PHP
            $data = json_decode($response, true);

            // Initialiser les valeurs par défaut
            $playersOnline = 0;
            $serverVersion = 'N/A';
            $serverStatus = 'Offline';

            // Vérifier si la réponse JSON est valide
            if ($data && isset($data['online'])) {
                if ($data['online']) {
                    $playersOnline = $data['players']['online'] ?? 0;
                    $serverVersion = $data['version'] ?? 'N/A';
                    $serverStatus = 'Online';
                }
            }

            // Ajouter les informations du serveur dans le tableau
            $serversInfo[] = [
                'host' => $host,
                'port' => $port,
                'status' => $serverStatus,
                'playersOnline' => $playersOnline,
                'serverVersion' => $serverVersion
            ];
        }
    }

    // Fermer les requêtes
    $stmt_servers->close();

    // Retourner les informations sous forme de tableau associatif
    return $serversInfo;
}



?>