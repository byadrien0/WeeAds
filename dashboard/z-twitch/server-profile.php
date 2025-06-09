<?php
include $_SERVER['DOCUMENT_ROOT'] . '/includes/config.php';
include $_SERVER['DOCUMENT_ROOT'] . '/includes/api_tokens.php';

// Vérifier si l'utilisateur est connecté
if (!isset($_SESSION['user_id'])) {
    header("Location: /index.php");
    exit();
}

$serverName = $serverCategory = $serverIcon = $serverWebsite = "";
$serverStatus = $serverRegion = $serverMemberCount = $serverDescription = "";
$serverCreationDate = $serverLogo = "";

// Fonction pour éviter les problèmes avec htmlspecialchars() en cas de null
function safe_htmlspecialchars($value)
{
    return htmlspecialchars($value ?? '', ENT_QUOTES, 'UTF-8');
}

// Fonction pour obtenir un token d'accès Twitch
function getTwitchAccessToken($twitchAppClientId, $twitchAppToken)
{
    $url = 'https://id.twitch.tv/oauth2/token';

    $params = [
        'client_id' => $twitchAppClientId,
        'client_secret' => $twitchAppToken,
        'grant_type' => 'client_credentials'
    ];

    $options = [
        'http' => [
            'header' => "Content-type: application/x-www-form-urlencoded",
            'method' => 'POST',
            'content' => http_build_query($params)
        ]
    ];

    $context = stream_context_create($options);
    $result = file_get_contents($url, false, $context);

    if ($result === FALSE) {
        die('Erreur lors de la récupération du token');
    }

    $data = json_decode($result, true);
    return $data['access_token'];
}

// Fonction pour obtenir les données de l'utilisateur Twitch
function getTwitchUserData($twitchAppClientId, $access_token, $user_id)
{
    $url = 'https://api.twitch.tv/helix/users?id=' . $user_id;

    $headers = [
        "Client-ID: $twitchAppClientId",
        "Authorization: Bearer $access_token"
    ];

    $options = [
        'http' => [
            'header' => implode("\r\n", $headers),
            'method' => 'GET'
        ]
    ];

    $context = stream_context_create($options);
    $result = file_get_contents($url, false, $context);

    if ($result === FALSE) {
        die('Erreur lors de la récupération des données de l\'utilisateur');
    }

    $data = json_decode($result, true);

    if (!empty($data['data'])) {
        return $data['data'][0]; // Les informations de l'utilisateur
    } else {
        return null; // Utilisateur non trouvé
    }
}

// Fonction pour obtenir les données du stream Twitch
function getTwitchStreamData($twitchAppClientId, $access_token, $user_login)
{
    $url = 'https://api.twitch.tv/helix/streams?user_login=' . $user_login;

    $headers = [
        "Client-ID: $twitchAppClientId",
        "Authorization: Bearer $access_token"
    ];

    $options = [
        'http' => [
            'header' => implode("\r\n", $headers),
            'method' => 'GET'
        ]
    ];

    $context = stream_context_create($options);
    $result = file_get_contents($url, false, $context);

    if ($result === FALSE) {
        die('Erreur lors de la récupération des données du stream');
    }

    $data = json_decode($result, true);

    if (!empty($data['data'])) {
        return $data['data'][0]; // Les informations du stream
    } else {
        return null; // Stream hors ligne
    }
}

// Fonction pour calculer le temps écoulé depuis une date donnée
function getTimeElapsed($started_at)
{
    $startTime = new DateTime($started_at);
    $currentTime = new DateTime();
    $interval = $currentTime->diff($startTime);

    $hours = $interval->h;
    $minutes = $interval->i;

    if ($hours > 0) {
        return "il y a {$hours}h{$minutes}";
    } else {
        return "il y a {$minutes}m";
    }
}

// Vérifier si l'utilisateur est déjà relié à un compte Twitch
$sql = "SELECT * FROM servers_twitch WHERE user_id = ?";
$stmt = $con->prepare($sql);
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    // L'utilisateur est déjà relié à un compte Twitch
    $server = $result->fetch_assoc();
    $server_twitch_Id = safe_htmlspecialchars($server['twitch_id']);
    $serverEmail = safe_htmlspecialchars($server['email']);
    $serverCreated_at = safe_htmlspecialchars($server['created_at']);
    $server_id_twitch = safe_htmlspecialchars($server['id']);

    // Récupérer les informations Twitch
    $access_token = getTwitchAccessToken($twitchAppClientId, $twitchAppToken);
    $twitchUserData = getTwitchUserData($twitchAppClientId, $access_token, $server_twitch_Id);

    if ($twitchUserData) {
        $serverName = $twitchUserData['display_name'];
        $serverDescription = $twitchUserData['description'];
        $serverLogo = $twitchUserData['profile_image_url'];
        $serverCreatedAt = $twitchUserData['created_at'];
        $serverViewCount = $twitchUserData['view_count'];
        $serverLogin = $twitchUserData['login'];

        // Récupérer les données du stream
        $streamData = getTwitchStreamData($twitchAppClientId, $access_token, $serverLogin);
    }
} else {
    // L'utilisateur n'est pas encore relié à un compte Twitch
    $serverDescription = "Le compte n'a pas encore été relié.";
}
?>

<!DOCTYPE html>
<html lang="fr">

<head>
    <!-- Encodage et compatibilité -->
    <meta charset="UTF-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <!-- Titre -->
    <title>AdNow - Trouvez des Sponsors pour Votre Compte Twitch</title>

    <!-- Meta SEO -->
    <meta name="title" content="AdNow - Trouvez des Sponsors pour Votre Compte Twitch">
    <meta name="description"
        content="Trouvez des sponsors pour votre compte Twitch avec AdNow. Explorez des opportunités pour monétiser et améliorer votre expérience de streaming grâce à notre plateforme.">
    <meta name="keywords"
        content="sponsors compte twitch, monétiser twitch, publicité twitch, AdNow, partenariat streaming, campagne publicitaire twitch, plateforme de sponsoring">
    <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1">
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
    <meta name="language" content="fr">
    <meta name="author" content="Équipe AdNow">
    <link rel="canonical" href="https://www.adnow.online/" />

    <!-- Open Graph -->
    <meta property="og:title" content="AdNow - Trouvez des Sponsors pour Votre Compte Twitch">
    <meta property="og:description"
        content="AdNow vous aide à trouver des sponsors pour votre compte Twitch. Découvrez des moyens de monétiser et d'améliorer votre communauté de streaming avec notre plateforme facile à utiliser.">
    <meta property="og:type" content="website">
    <meta property="og:url" content="https://www.adnow.online/">
    <meta property="og:image" content="https://www.adnow.online/assets/og-image.png">
    <meta property="og:site_name" content="AdNow">
    <meta property="og:locale" content="fr_FR">

    <!-- Twitter Cards -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="AdNow - Trouvez des Sponsors pour Votre Compte Twitch">
    <meta name="twitter:description" content="Monétisez votre compte Twitch grâce aux sponsors avec AdNow.">
    <meta name="twitter:image" content="https://www.adnow.online/assets/og-image.png">
    <meta name="twitter:site" content="@AdNow">
    <meta name="twitter:creator" content="@AdNow">

    <!-- Données structurées JSON-LD -->
    <script type="application/ld+json">
    {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "name": "AdNow",
        "url": "https://www.adnow.online/",
        "description": "Trouvez des sponsors pour votre compte Twitch grâce à AdNow.",
        "inLanguage": "fr-FR",
        "publisher": {
            "@type": "Organization",
            "name": "AdNow",
            "logo": {
                "@type": "ImageObject",
                "url": "https://www.adnow.online/assets/og-image.png"
            }
        }
    }
    </script>

    <!-- Notifications & Cookies -->
    <link href="/styles/css/notification.css" rel="stylesheet">
    <script src="/styles/js/notification.js"></script>
    <link href="/styles/css/cookie.css" rel="stylesheet">
    <script src="/styles/js/cookie.js"></script>

    <!-- Feuilles de style -->
    <link href="https://cdn.jsdelivr.net/npm/litepicker/dist/css/litepicker.css" rel="stylesheet">
    <link href="/dashboard/css/styles.css" rel="stylesheet">

    <!-- Favicon -->
    <link rel="apple-touch-icon" sizes="180x180" href="/styles/img/apple-touch-icon.png">
    <link rel="icon" type="image/png" sizes="32x32" href="/styles/img/favicon-32x32.png">
    <link rel="icon" type="image/png" sizes="16x16" href="/styles/img/favicon-16x16.png">

    <!-- Icônes -->
    <script data-search-pseudo-elements defer
        src="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.3.0/js/all.min.js" crossorigin="anonymous"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/feather-icons/4.29.0/feather.min.js"
        crossorigin="anonymous"></script>

    <!-- Style personnalisé -->
    <style>
        .token-container {
            position: relative;
        }

        .token-container input {
            width: calc(100% - 30px);
            display: inline-block;
        }

        .token-container button {
            position: absolute;
            right: 0;
            top: 0;
            height: 100%;
            border: none;
            background: transparent;
            cursor: pointer;
        }

        .live-badge {
            background-color: #ff0000;
            color: white;
            padding: 5px 10px;
            border-radius: 5px;
            display: inline-block;
            margin-bottom: 10px;
        }

        .stream-info {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            justify-content: center;
        }

        .stream-info div {
            background-color: #f8f9fa;
            padding: 10px;
            border-radius: 5px;
            flex: 1;
            min-width: 150px;
            text-align: center;
        }

        .stream-container {
            display: flex;
            flex-direction: column;
            align-items: center;
        }

        .stream-player {
            width: 100%;
            max-width: 800px;
            margin-bottom: 20px;
            border-radius: 10px;
            overflow: hidden;
        }

        .stream-stats {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 20px;
            margin-top: 20px;
        }

        .stream-stats div {
            background-color: #f8f9fa;
            padding: 15px;
            border-radius: 10px;
            text-align: center;
            min-width: 150px;
        }
    </style>
</head>

<body class="nav-fixed">
    <?php require_once $_SERVER['DOCUMENT_ROOT'] . '/dashboard/includes/nav-top.php'; ?>
    <div id="layoutSidenav">
        <div id="layoutSidenav_nav">
            <?php require_once $_SERVER['DOCUMENT_ROOT'] . '/dashboard/includes/nav-left.php'; ?>
        </div>
        <div id="layoutSidenav_content">
            <main>
                <header class="page-header page-header-compact page-header-light border-bottom bg-white mb-4">
                    <div class="container-xl px-4">
                        <div class="page-header-content">
                            <div class="row align-items-center justify-content-between pt-3">
                                <div class="col-auto mb-3">
                                    <h1 class="page-header-title">
                                        <div class="page-header-icon"><i class="fas fa-cogs"></i></div>
                                        Paramètres du compte - <?php echo $serverName; ?>
                                    </h1>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>
                <!-- Main page content -->
                <div class="container-xl px-4 mt-4">
                    <hr class="mt-0 mb-4" />
                    <div class="row">
                        <div class="col-xl-4">
                            <!-- Profile picture card -->
                            <div class="card mb-4 mb-xl-0">
                                <div class="card-header bg-secondary text-white">Photo du Compte</div>
                                <div class="card-body text-center">
                                    <?php if (!empty($serverCreated_at)) { ?>
                                        <!-- Profile picture image -->

                                        <img class="img-account-profile mb-2"
                                            src="<?php echo $serverLogo ?: 'assets/img/illustrations/profiles/profile-1.png'; ?>"
                                            alt=""
                                            style="width: 200px; height: 200px; object-fit: cover; border-radius: 20px;" />


                                    <?php } ?>
                                    <div class="small font-italic text-muted mb-4">
                                        <?php if (empty($serverCreated_at)) { ?>
                                            L'image s'affichera une fois que votre compte sera connecté.
                                        <?php } ?>
                                    </div>
                                </div>
                            </div>

                            <br>

                            <div class="card mb-4">
                                <div class="card-body text-center p-5">
                                    <img class="img-fluid mb-5"
                                        src="/dashboard/assets/img/illustrations/data-report.svg">
                                    <h4>Lancez Votre Campagne</h4>
                                    <p class="mb-4">Prêt à donner vie à vos idées ? Créez dès maintenant votre propre
                                        campagne et commencez à atteindre vos objectifs comme jamais auparavant !</p>
                                    <a class="btn btn-primary p-3"
                                        href="/dashboard/z-campaigns/campaign-create.php">Démarrer Maintenant</a>
                                </div>
                            </div>

                        </div>
                        <div class="col-xl-8">
                            <!-- Account details card -->
                            <div class="card mb-4">
                                <div class="card-header bg-secondary text-white">Informations Générales</div>
                                <div class="card-body">
                                    <?php if (empty($serverCreated_at)) { ?>
                                        <div class="alert alert-info mb-4" role="alert">
                                            <svg class="svg-inline--fa fa-circle-info" aria-hidden="true" focusable="false"
                                                data-prefix="fas" data-icon="circle-info" role="img"
                                                xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" data-fa-i2svg="">
                                                <path fill="currentColor"
                                                    d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM216 336h24V272H216c-13.3 0-24-10.7-24-24s10.7-24 24-24h48c13.3 0 24 10.7 24 24v88h8c13.3 0 24 10.7 24 24s-10.7 24-24 24H216c-13.3 0-24-10.7-24-24s10.7-24 24-24zm40-208a32 32 0 1 1 0 64 32 32 0 1 1 0-64z">
                                                </path>
                                            </svg>
                                            <small>Pour configurer votre compte, commencez par lier votre compte Twitch en
                                                <a href="https://adnow.online/dashboard/z-account/add-server.php?app=twitch"
                                                    target="_blank">cliquant ici</a>.</small>
                                        </div>

                                    <?php } ?>

                                    <div class="row">

                                        <?php if (!empty($serverCreated_at)) { ?>

                                            <div class="col-md-6 mb-3">
                                                <label class="form-label"><i class="fas fa-user"></i> Nom du Compte
                                                    :</label>
                                                <p class="form-control-plaintext bg-light p-2 rounded">
                                                    <?php echo $serverName; ?>
                                                </p>
                                            </div>

                                            <div class="col-md-6 mb-3">
                                                <label class="form-label"><i class="fas fa-envelope"></i> Email :</label>
                                                <p class="form-control-plaintext bg-light p-2 rounded">
                                                    <?php echo $serverEmail; ?>
                                                </p>
                                            </div>

                                            <div class="mb-3">
                                                <label class="form-label"><i class="fas fa-server"></i> Description du
                                                    Compte Twitch :</label>
                                                <p class="form-control-plaintext bg-light p-2 rounded">
                                                    <?php echo $serverDescription; ?>
                                                </p>
                                            </div>

                                            <div class="col-md-6 mb-3">
                                                <label class="form-label"><i class="fas fa-user-tag"></i> Type de compte
                                                    :</label>
                                                <p class="form-control-plaintext bg-light p-2 rounded">
                                                    <?php echo !empty($serverType) ? $serverType : 'Lambda'; ?>
                                                </p>
                                            </div>

                                            <div class="col-md-6 mb-3">
                                                <label class="form-label"><i class="fas fa-calendar-alt"></i> Date de
                                                    création :</label>
                                                <p class="form-control-plaintext bg-light p-2 rounded">
                                                    <?php echo $serverCreatedAt; ?>
                                                </p>
                                            </div>

                                        <?php } ?>

                                    </div>
                                </div>
                            </div>

                            <!-- Section pour afficher les informations du live -->
                            <?php if ($streamData) { ?>
                                <div class="col-md-12 mb-3">
                                    <div class="card">
                                        <div class="card-header bg-danger text-white">
                                            <span class="live-badge"> <i class="fas fa-video"></i> EN DIRECT SUR
                                                TWITCH</span>
                                        </div>
                                        <div class="card-body stream-container">
                                            <h5 class="card-title"><?php echo $streamData['title']; ?></h5>
                                            <div class="stream-player">
                                                <iframe
                                                    src="https://player.twitch.tv/?channel=<?php echo $serverLogin; ?>&parent=adnow.online"
                                                    frameborder="0" allowfullscreen="true" scrolling="no" height="450"
                                                    width="100%">
                                                </iframe>
                                            </div>
                                            <div class="stream-stats">
                                                <div><strong>🎮 Jeu :</strong> <?php echo $streamData['game_name']; ?></div>
                                                <div><strong>👀 Spectateurs :</strong>
                                                    <?php echo $streamData['viewer_count']; ?></div>
                                                <div><strong>⏰ Lancement :</strong>
                                                    <?php echo getTimeElapsed($streamData['started_at']); ?></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            <?php } else { ?>
                                <div class="col-md-12 mb-3">
                                    <div class="card">
                                        <div class="card-header bg-secondary text-white">
                                            <span class="live-badge"> <i class="fas fa-video"></i> STATUT DU STREAM</span>
                                        </div>
                                        <div class="card-body stream-container">
                                            <p class="text-center">Aucune statistique n'est disponible car le streamer n'est
                                                pas en live.</p>
                                        </div>
                                    </div>
                                </div>
                            <?php } ?>

                            <?php
                            if ($serverCreated_at) {
                                $query = "
                            SELECT
                                c.campaign_id,
                                c.budget,
                                c.objectif_cpv,
                                c.impression_total,
                                c.description,
                                c.date_debut,
                                c.logo_url,
                                c.nom,
                                c.status,
                                COALESCE(COUNT(i.id), 0) AS impressions_realisees,
                                c.impression_total - COALESCE(COUNT(i.id), 0) AS impressions_restantes,
                                CASE
                                    WHEN c.date_debut > NOW() THEN 'not start'
                                    WHEN c.impression_total - COALESCE(COUNT(i.id), 0) <= 0 THEN 'finish'
                                    ELSE 'start'
                                END AS campagne_info,
                                CASE
                                    WHEN c.date_debut > NOW() THEN DATEDIFF(c.date_debut, NOW())
                                    WHEN c.impression_total - COALESCE(COUNT(i.id), 0) <= 0 THEN -1
                                    ELSE 0
                                END AS days_remaining,
                                (
                                    SELECT CASE WHEN COUNT(*) > 0 THEN 'yes' ELSE 'no' END
                                    FROM campaigns_diffusions cd
                                    WHERE cd.campaigns_id = c.campaign_id
                                    AND cd.server_id = ?
                                    AND cd.app = 'twitch'
                                ) AS is_server_registered
                            FROM
                                campaigns c
                                LEFT JOIN campaigns_impression i ON c.campaign_id = i.campaign_id
                            WHERE
                                c.app_twitch = 'yes'
                                AND c.status = 'show'
                            GROUP BY
                                c.campaign_id,
                                c.budget,
                                c.objectif_cpv,
                                c.impression_total,
                                c.description,
                                c.date_debut,
                                c.logo_url,
                                c.nom,
                                c.status
                            ORDER BY
                                CASE
                                    WHEN c.date_debut > NOW() THEN 1
                                    WHEN c.impression_total - COALESCE(COUNT(i.id), 0) <= 0 THEN 2
                                    ELSE 0
                                END,
                                c.date_debut ASC,
                                impressions_restantes ASC;
                            ";

                                // Préparation de la requête
                                $stmt = mysqli_prepare($con, $query);
                                if (!$stmt) {
                                    die('Erreur préparation requête : ' . mysqli_error($con));
                                }

                                // Lier les paramètres
                                mysqli_stmt_bind_param($stmt, 'i', $server_id_twitch);

                                // Exécution de la requête
                                mysqli_stmt_execute($stmt);
                                $result = mysqli_stmt_get_result($stmt);

                                if (!$result) {
                                    die('Erreur exécution requête : ' . mysqli_error($con));
                                }

                                // Traitement des résultats
                                $campaign_details = [];
                                while ($row = mysqli_fetch_assoc($result)) {
                                    $is_registered = $row['is_server_registered'] === 'yes';
                                    $campaign_details[] = [
                                        'campaign_id' => $row['campaign_id'],
                                        'nom' => $row['nom'] ?? 'Nom non disponible',
                                        'description' => $row['description'],
                                        'logo_url' => $row['logo_url'] ?? 'default-logo.png',
                                        'impressions_restantes' => $row['impressions_restantes'],
                                        'objectif_cpv' => $row['objectif_cpv'],
                                        'campagne_info' => $row['campagne_info'],
                                        'days_remaining' => $row['days_remaining'],
                                        'is_registered' => $is_registered,
                                    ];
                                }
                                ?>

                                <!-- Affichage des campagnes -->
                                <div class="card mb-4">
                                    <div class="card-header bg-secondary text-white">Campagnes disponibles</div>
                                    <div class="card-body">
                                        <div class="table-responsive">
                                            <table class="table table-bordered text-center">
                                                <thead class="table-light">
                                                    <tr>
                                                        <th>Logo</th>
                                                        <th>Nom</th>
                                                        <th>Status</th>
                                                        <th>CPM</th>
                                                        <th>Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    <?php if (!empty($campaign_details)): ?>
                                                        <?php foreach ($campaign_details as $campaign): ?>
                                                            <tr class="align-middle">
                                                                <td style="width: 120px;">
                                                                    <img src="<?php echo htmlspecialchars($campaign['logo_url']); ?>"
                                                                        class="img-fluid" alt="Logo de la campagne"
                                                                        style="max-height: 50px;">
                                                                </td>
                                                                <td>
                                                                    <h5 class="mb-1">
                                                                        <?php echo htmlspecialchars($campaign['nom']); ?>
                                                                    </h5>
                                                                </td>
                                                                <td>
                                                                    <?php if ($campaign['campagne_info'] === 'not start'): ?>
                                                                        <p class="text-muted mb-1">Début dans
                                                                            <strong><?php echo htmlspecialchars($campaign['days_remaining']); ?>
                                                                                jour(s)</strong>
                                                                        </p>
                                                                    <?php elseif ($campaign['campagne_info'] === 'finish'): ?>
                                                                        <p class="text-muted mb-1">Terminée</p>
                                                                    <?php else: ?>
                                                                        <p class="text-muted mb-1">Impressions :
                                                                            <strong><?php echo htmlspecialchars($campaign['impressions_restantes']); ?></strong>
                                                                        </p>
                                                                    <?php endif; ?>
                                                                </td>
                                                                <td>
                                                                    <span
                                                                        class="fw-bold"><?php echo number_format($campaign['objectif_cpv'], 2, ',', ' '); ?>€</span>
                                                                </td>
                                                                <td>
                                                                    <?php if ($campaign['is_registered']): ?>
                                                                    <?php else: ?>
                                                                        <a href="/dashboard/z-campaigns/join-campaign.php?campagne=<?php echo $campaign['campaign_id']; ?>&app=twitch&server_id=<?php echo $server_id_twitch; ?>"
                                                                            class="btn btn-success btn-sm">Rejoindre</a>
                                                                    <?php endif; ?>
                                                                    <a href="/dashboard/z-campaigns/info-campaign.php?campaign_id=<?php echo $campaign['campaign_id']; ?>"
                                                                        class="btn btn-info btn-sm">Détails</a>
                                                                </td>
                                                            </tr>
                                                        <?php endforeach; ?>
                                                    <?php else: ?>
                                                        <tr>
                                                            <td colspan="5">
                                                                <div class="alert alert-warning text-center mb-0">
                                                                    Aucune campagne trouvée.
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    <?php endif; ?>
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>

                                <?php
                            }
                            ?>

                        </div>



                    </div>
                </div>

            </main>
        </div>
    </div>
    <script data-cfasync="false" src="cdn-cgi/scripts/5c5dd728/cloudflare-static/email-decode.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.2.3/dist/js/bootstrap.bundle.min.js"
        crossorigin="anonymous"></script>
    <script src="js/scripts.js"></script>
    <script>
        function toggleToken() {
            var tokenInput = document.getElementById('tokenInput');
            var toggleButton = document.getElementById('toggleButton');
            if (tokenInput.type === 'password') {
                tokenInput.type = 'text';
                toggleButton.innerHTML = '<i class="fas fa-eye-slash"></i>';
            } else {
                tokenInput.type = 'password';
                toggleButton.innerHTML = '<i class="fas fa-eye"></i>';
            }
        }
    </script>
</body>

</html>