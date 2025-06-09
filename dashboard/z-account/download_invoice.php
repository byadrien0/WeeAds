<?php
require_once $_SERVER['DOCUMENT_ROOT'] . '/includes/config.php';
require_once $_SERVER['DOCUMENT_ROOT'] . '/vendor/autoload.php';

use Dompdf\Dompdf;

// Vérifier si l'utilisateur est connecté
if (!isset($_SESSION['user_id'])) {
    header("Location: /index.php");
    exit();
}

// Vérifier si l'ID de la facture est fourni
if (!isset($_GET['id'])) {
    die('ID de facture non spécifié.');
}

$invoice_id = $_GET['id'];

// Récupérer les détails de la facture de la base de données
$user_id = $_SESSION['user_id'];
$sql = "SELECT * FROM purchase WHERE id = ? AND user_id = ?";
$stmt = $con->prepare($sql);
$stmt->bind_param('ii', $invoice_id, $user_id);
$stmt->execute();
$result = $stmt->get_result();
$invoice = $result->fetch_assoc();
$stmt->close();

// Vérifiez si la facture existe avant de fermer la connexion
if (!$invoice) {
    $con->close();
    die('Facture non trouvée.');
}

// Récupérer les informations de l'utilisateur
$sql_user = "SELECT * FROM users WHERE id = ?";
$stmt_user = $con->prepare($sql_user);
$stmt_user->bind_param('i', $user_id);
$stmt_user->execute();
$result_user = $stmt_user->get_result();
$user = $result_user->fetch_assoc();
$stmt_user->close();

// Récupérer les détails de la campagne si la facture est liée à une campagne
$campaign_details = null;
if ($invoice['category'] === 'campaign' && isset($invoice['purchase_item_id'])) {
    $campaign_id = $invoice['purchase_item_id'];
    $sql_campaign = "SELECT * FROM campaigns WHERE campaign_id = ?";
    $stmt_campaign = $con->prepare($sql_campaign);
    $stmt_campaign->bind_param('i', $campaign_id);
    $stmt_campaign->execute();
    $result_campaign = $stmt_campaign->get_result();
    $campaign_details = $result_campaign->fetch_assoc();
    $stmt_campaign->close();
}

// Générer le PDF
$dompdf = new Dompdf();
$html = '
<!DOCTYPE html>
<html>
<head>
    <title>Facture #' . htmlspecialchars($invoice['id']) . '</title>
    <style>
        body { font-family: Arial, sans-serif; }
        .invoice-box { max-width: 800px; margin: auto; padding: 30px; border: 1px solid #eee; box-shadow: 0 0 10px rgba(0, 0, 0, .15); font-size: 16px; line-height: 24px; color: #555; }
        .invoice-box table { width: 100%; line-height: inherit; text-align: left; }
        .invoice-box table td { padding: 5px; vertical-align: top; }
        .invoice-box table tr td:nth-child(2) { text-align: right; }
        .invoice-box table tr.top table td { padding-bottom: 20px; }
        .invoice-box table tr.information table td { padding-bottom: 40px; }
        .invoice-box table tr.heading td { background: #eee; border-bottom: 1px solid #ddd; font-weight: bold; }
        .invoice-box table tr.details td { padding-bottom: 20px; }
        .invoice-box table tr.item td { border-bottom: 1px solid #eee; }
        .invoice-box table tr.item.last td { border-bottom: none; }
        .invoice-box table tr.total td:nth-child(2) { border-top: 2px solid #eee; font-weight: bold; }
        .status-paid { color: green; }
        .status-pending { color: orange; }
        .status-cancelled { color: red; }
    </style>
</head>
<body>
    <div class="invoice-box">
        <table>
            <tr class="top">
                <td colspan="2">
                    <table>
                        <tr>
                            <td class="title">
                                <h2>Facture #' . htmlspecialchars($invoice['id']) . '</h2>
                            </td>
                            <td>
                                Date: ' . date('d/m/Y', strtotime($invoice['purchase_date'])) . '<br>
                                Statut: <span class="status-' . htmlspecialchars($invoice['payment_status']) . '">' . ucfirst(htmlspecialchars($invoice['payment_status'])) . '</span>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
            <tr class="information">
                <td colspan="2">
                    <table>
                        <tr>
                            <td>
                                WeeklyTech LAINE Adrien EI<br>
                                Fromelennes<br>
                                SIRET: 92408249800024 <br>
                                Code APE: 6201Z <br>
                                TVA non applicable, art. 293 B du CGI
                            </td>
                            <td>
                                Client<br>
                                ' . htmlspecialchars($user['acc_username']) . '<br>
                                ' . htmlspecialchars($user['acc_email']) . '
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
            <tr class="heading">
                <td>Description</td>
                <td>Montant</td>
            </tr>
            <tr class="details">
                <td>' . htmlspecialchars($invoice['category']) . '</td>
                <td>€' . number_format($invoice['price'], 2) . '</td>
            </tr>';

if ($campaign_details) {
    $html .= '
            <tr class="details">
                <td colspan="2">
                    <h3>Détails de la campagne</h3>
                    <p><strong>Nom:</strong> ' . htmlspecialchars($campaign_details['nom']) . '</p>
                    <p><strong>Date de début:</strong> ' . date('d/m/Y', strtotime($campaign_details['date_debut'])) . '</p>
                    <p><strong>Budget:</strong> €' . number_format($campaign_details['budget'], 2) . '</p>
                    <p><strong>Objectif CPV:</strong> €' . number_format($campaign_details['objectif_cpv'], 2) . '</p>
                    <p><strong>Impressions totales:</strong> ' . htmlspecialchars($campaign_details['impression_total']) . '</p>
                    <p><strong>Diffusions par heure:</strong> ' . htmlspecialchars($campaign_details['diff_per_hour']) . '</p>
                </td>
            </tr>';
}

$html .= '
            <tr class="total">
                <td></td>
                <td>Total TTC: €' . number_format($invoice['price'], 2) . '</td>
            </tr>
        </table>
    </div>
</body>
</html>
';

$dompdf->loadHtml($html);
$dompdf->setPaper('A4', 'portrait');
$dompdf->render();

// Fermez la connexion après avoir généré le PDF
$con->close();

$dompdf->stream("facture_" . $invoice['id'] . ".pdf", array("Attachment" => true));
?>