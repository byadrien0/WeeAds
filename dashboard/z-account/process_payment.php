<?php
require_once $_SERVER['DOCUMENT_ROOT'] . '/includes/config.php';
require_once $_SERVER['DOCUMENT_ROOT'] . '/includes/api_tokens.php';
require_once $_SERVER['DOCUMENT_ROOT'] . '/vendor/autoload.php'; // Assurez-vous que le chemin est correct

use Stripe\Stripe;
use Stripe\Checkout\Session;

// Vérifier si l'utilisateur est connecté
if (!isset($_SESSION['user_id'])) {
    header("Location: /index.php"); // Rediriger vers la page de connexion
    exit(); // Arrêter l'exécution du script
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
$con->close();

if (!$invoice) {
    die('Facture non trouvée.');
}

// Configurer Stripe
Stripe::setApiKey("$stripeApiKey");

// Créer une session de paiement Stripe
$session = Session::create([
    'payment_method_types' => ['card'],
    'line_items' => [
        [
            'price_data' => [
                'currency' => 'eur',
                'product_data' => [
                    'name' => 'Paiement de la facture #' . $invoice['id'],
                ],
                'unit_amount' => $invoice['price'] * 100, // Montant en centimes
            ],
            'quantity' => 1,
        ]
    ],
    'mode' => 'payment',
    'success_url' => 'https://adnow.online/dashboard/z-account/invoices.php',
    'cancel_url' => 'https://adnow.online/dashboard/z-account/invoices.php',
    'metadata' => [
        'user_id' => $_SESSION['user_id'],
        'invoice_id' => $invoice['id'],
        'purchase_item_id' => $invoice['purchase_item_id'],
    ],
]);

// Rediriger vers la page de paiement Stripe
header("Location: " . $session->url);
exit();
?>