<?php
include $_SERVER['DOCUMENT_ROOT'] . '/includes/config.php';

// Vérifier si l'utilisateur est connecté
if (!isset($_SESSION['user_id'])) {
    header("Location: /index.php"); // Rediriger vers la page de connexion
    exit(); // Arrêter l'exécution du script
}

// Récupérer les factures de la base de données
$user_id = $_SESSION['user_id'];
$sql = "SELECT * FROM purchase WHERE user_id = ? ORDER BY purchase_date DESC";
$stmt = $con->prepare($sql);
$stmt->bind_param('i', $user_id);
$stmt->execute();
$result = $stmt->get_result();
$invoices = $result->fetch_all(MYSQLI_ASSOC);
$stmt->close();
$con->close();
?>

<!DOCTYPE html>
<html lang="fr">

<head>
    <meta charset="UTF-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AdNow - Trouvez des Sponsors pour Votre Serveur de Jeu</title>

    <!-- Meta SEO -->
    <meta name="title" content="AdNow - Trouvez des Sponsors pour Votre Serveur de Jeu">
    <meta name="description"
        content="Trouvez des sponsors pour votre serveur de jeu avec AdNow. Explorez des opportunités pour monétiser et améliorer votre expérience de jeu grâce à notre plateforme.">
    <meta name="robots" content="index, follow">
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
    <meta name="language" content="Français">
    <meta name="author" content="Équipe AdNow">

    <!-- Notif -->
    <link href="/styles/css/notification.css" rel="stylesheet">
    <script src="/styles/js/notification.js"></script>

    <!-- Cookie -->
    <link href="/styles/css/cookie.css" rel="stylesheet">
    <script src="/styles/js/cookie.js"></script>

    <!-- Partage sur les réseaux sociaux -->
    <meta property="og:title" content="AdNow - Trouvez des Sponsors pour Votre Serveur de Jeu">
    <meta property="og:site_name" content="AdNow">
    <meta property="og:url" content="https://www.adnow.online/">
    <meta property="og:description"
        content="AdNow vous aide à trouver des sponsors pour votre serveur de jeu. Découvrez des moyens de monétiser et d'améliorer votre communauté de jeu avec notre plateforme facile à utiliser.">
    <meta property="og:type" content="website">
    <meta property="og:image" content="https://www.adnow.online/assets/og-image.png">
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:site" content="@AdNow" />
    <meta name="twitter:creator" content="@AdNow" />
    <link href="https://cdn.jsdelivr.net/npm/litepicker/dist/css/litepicker.css" rel="stylesheet" />
    <link href="/dashboard/css/styles.css" rel="stylesheet" />
    <link rel="apple-touch-icon" sizes="180x180" href="/styles/img/apple-touch-icon.png">
    <link rel="icon" type="image/png" sizes="32x32" href="/styles/img/favicon-32x32.png">
    <link rel="icon" type="image/png" sizes="16x16" href="/styles/img/favicon-16x16.png">
    <script data-search-pseudo-elements="" defer=""
        src="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.3.0/js/all.min.js" crossorigin="anonymous"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/feather-icons/4.29.0/feather.min.js" crossorigin="anonymous">
    </script>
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
                                        <div class="page-header-icon"><i data-feather="file-text"></i></div>
                                        Historique des Factures
                                    </h1>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                <!-- Main page content-->
                <div class="container-xl px-4 mt-4">
                    <?php require_once $_SERVER['DOCUMENT_ROOT'] . '/dashboard/includes/account-navbar.php'; ?>
                    <hr class="mt-0 mb-4" />

                    <!-- Notification : Télécharger les factures -->
                    <div class="alert alert-success mb-4" role="alert">
                        <svg class="svg-inline--fa fa-circle-check" aria-hidden="true" focusable="false"
                            data-prefix="fas" data-icon="circle-check" role="img" xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 512 512">
                            <path fill="currentColor"
                                d="M256 8C119 8 8 119 8 256s111 248 248 248 248-111 248-248S393 8 256 8zm104.5 164.5l-128 160a16 16 0 0 1-23.5 1.4l-64-64a16 16 0 1 1 22.6-22.6l51.7 51.7 116.7-145.9a16 16 0 1 1 24.5 20.4z">
                            </path>
                        </svg>
                        <small>
                            Maintenant vous pouvez <strong>télécharger vos factures au format PDF</strong> après le
                            paiement.
                        </small>
                    </div>

                    <!-- Notification : Facture en attente -->
                    <div class="alert alert-warning mb-4" role="alert">
                        <svg class="svg-inline--fa fa-exclamation-circle" aria-hidden="true" focusable="false"
                            data-prefix="fas" data-icon="exclamation-circle" role="img"
                            xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
                            <path fill="currentColor"
                                d="M256 8C119.03 8 8 119.03 8 256s111.03 248 248 248 248-111.03 248-248S392.97 8 256 8zM256 392c-13.25 0-24 10.75-24 24s10.75 24 24 24 24-10.75 24-24-10.75-24-24-24zm24-160v96c0 13.25-10.75 24-24 24s-24-10.75-24-24v-96c0-13.25 10.75-24 24-24s24 10.75 24 24z">
                            </path>
                        </svg>
                        <small>
                            Quand votre facture est <strong>en attente</strong>, vous pouvez régler le paiement
                            uniquement sur cette page. Les paiements sont <strong>propulsés par Stripe</strong> 🔐.
                        </small>
                    </div>


                    <!-- Historique des factures -->
                    <div class="card mb-4">
                        <div class="card-header bg-secondary text-white">Historique des Factures</div>
                        <div class="card-body p-0">
                            <!-- Tableau d'historique des factures -->
                            <div class="table-responsive table-invoice-history">
                                <table class="table mb-0">
                                    <thead>
                                        <tr>
                                            <th class="border-gray-200" scope="col">ID de Facture</th>
                                            <th class="border-gray-200" scope="col">Date</th>
                                            <th class="border-gray-200" scope="col">Montant</th>
                                            <th class="border-gray-200" scope="col">Moyen de Paiement</th>
                                            <th class="border-gray-200" scope="col">Statut</th>
                                            <th class="border-gray-200" scope="col">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <?php foreach ($invoices as $invoice): ?>
                                            <tr>
                                                <td><?php echo htmlspecialchars($invoice['id'] ?? 'Non spécifié'); ?></td>
                                                <td><?php echo date('d/m/Y', strtotime($invoice['purchase_date'])); ?></td>
                                                <td>€<?php echo number_format($invoice['price'], 2); ?></td>
                                                <td>
                                                    <?php
                                                    // Afficher le moyen de paiement ou un message par défaut si nul
                                                    echo htmlspecialchars($invoice['payment_method'] ?? 'Non spécifié');
                                                    ?>
                                                </td>
                                                <td>
                                                    <?php
                                                    // Annuler les paiements en attente depuis plus de 7 jours
                                                    if (
                                                        $invoice['payment_status'] === 'pending' &&
                                                        (time() - strtotime($invoice['purchase_date'])) > 604800 // 7 jours en secondes
                                                    ) {
                                                        $invoice['payment_status'] = 'cancelled'; // Modifier le statut localement
                                                    }

                                                    // Afficher le badge en fonction du statut de paiement
                                                    switch ($invoice['payment_status']) {
                                                        case 'paid':
                                                            echo '<span class="badge bg-success">Payé</span>';
                                                            break;
                                                        case 'cancelled':
                                                            echo '<span class="badge bg-danger">Annulé</span>';
                                                            break;
                                                        default:
                                                            echo '<span class="badge bg-warning">En attente</span>';
                                                            break;
                                                    }
                                                    ?>
                                                </td>
                                                <td>
                                                    <?php if ($invoice['payment_status'] === 'paid'): ?>
                                                        <a class="btn btn-sm btn-primary"
                                                            href="download_invoice.php?id=<?php echo urlencode($invoice['id']); ?>">
                                                            Voir
                                                        </a>
                                                    <?php elseif ($invoice['payment_status'] === 'pending'): ?>
                                                        <a class="btn btn-sm btn-warning"
                                                            href="process_payment.php?id=<?php echo urlencode($invoice['id']); ?>">
                                                            Payer
                                                        </a>
                                                    <?php else: ?>
                                                        <a class="btn btn-sm btn-primary"
                                                            href="download_invoice.php?id=<?php echo urlencode($invoice['id']); ?>">
                                                            Voir
                                                        </a>
                                                    <?php endif; ?>
                                                </td>
                                            </tr>
                                        <?php endforeach; ?>

                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    </div>
    <script data-cfasync="false" src="cdn-cgi/scripts/5c5dd728/cloudflare-static/email-decode.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.2.3/dist/js/bootstrap.bundle.min.js" crossorigin="anonymous">
    </script>
    <script src="/dashboard/js/scripts.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/2.9.4/Chart.min.js" crossorigin="anonymous"></script>
    <script src="/dashboard/assets/demo/chart-area-demo.js"></script>
    <script src="/dashboard/assets/demo/chart-bar-demo.js"></script>
    <script src="/dashboard/assets/demo/chart-pie-demo.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/litepicker/dist/bundle.js" crossorigin="anonymous"></script>
</body>

</html>