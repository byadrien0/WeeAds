<?php
require_once $_SERVER['DOCUMENT_ROOT'] . '/includes/database.php';
require_once $_SERVER['DOCUMENT_ROOT'] . '/includes/api_tokens.php';
require_once $_SERVER['DOCUMENT_ROOT'] . '/vendor/autoload.php'; // Assurez-vous que le chemin est correct

use Stripe\Stripe;
use Stripe\Webhook;
use Stripe\PaymentIntent;
use Stripe\PaymentMethod;

// Configurer votre clé secrète Stripe
Stripe::setApiKey("$stripeApiKey");

// Récupérer le payload et la signature de l'en-tête
$payload = @file_get_contents('php://input');
$sig_header = $_SERVER['HTTP_STRIPE_SIGNATURE'];

// Vérifier la signature de l'événement
try {
    $event = Webhook::constructEvent(
        $payload,
        $sig_header,
        $stripeEndpointSecret
    );
} catch (\UnexpectedValueException $e) {
    // Invalid payload
    http_response_code(400);
    exit();
} catch (\Stripe\Exception\SignatureVerificationException $e) {
    // Invalid signature
    http_response_code(400);
    exit();
}

// Traiter l'événement
switch ($event->type) {
    case 'checkout.session.completed':
        $session = $event->data->object; // Contient les informations de la session de paiement

        // Extraire les métadonnées
        $userId = filter_var($session->metadata->user_id, FILTER_SANITIZE_NUMBER_INT);
        $budget = $session->amount_total / 100; // Montant total en euros
        $sessionId = filter_var($session->id, FILTER_SANITIZE_SPECIAL_CHARS);
        $campaignId = filter_var($session->metadata->purchase_item_id, FILTER_SANITIZE_NUMBER_INT);

        // Récupérer le PaymentIntent pour obtenir les détails du moyen de paiement
        $paymentIntentId = filter_var($session->payment_intent, FILTER_SANITIZE_SPECIAL_CHARS);
        $paymentIntent = PaymentIntent::retrieve($paymentIntentId);
        $paymentMethodId = filter_var($paymentIntent->payment_method, FILTER_SANITIZE_SPECIAL_CHARS);
        $paymentMethod = PaymentMethod::retrieve($paymentMethodId);
        $paymentMethodType = filter_var($paymentMethod->type, FILTER_SANITIZE_SPECIAL_CHARS); // Type de moyen de paiement


    case 'payment_intent.succeeded':
        $paymentIntent = $event->data->object; // Contient les informations du PaymentIntent

        // Mettre à jour le statut de la campagne
        $sql_update_campaign = "UPDATE campaigns SET status = 'show' WHERE campaign_id = ?";
        $stmt_update_campaign = $con->prepare($sql_update_campaign);
        $stmt_update_campaign->bind_param('i', $campaignId);

        if (!$stmt_update_campaign->execute()) {
            http_response_code(500);
            echo 'Error updating campaign status: ' . htmlspecialchars($stmt_update_campaign->error);
            exit();
        }

        $stmt_update_campaign->close();

        // Préparer la requête pour mettre à jour la table purchase
        $stmt_update = $con->prepare("
            UPDATE purchase
            SET payment_status = 'paid', payment_method = ?, payment_method_type = ?
            WHERE purchase_item_id = ?
        ");

        // Vérifier la préparation de la requête
        if ($stmt_update === false) {
            http_response_code(500);
            echo 'Error preparing update statement: ' . htmlspecialchars($con->error);
            exit();
        }

        // Lier les paramètres
        $stmt_update->bind_param('ssi', $paymentMethodId, $paymentMethodType, $campaignId);

        // Exécuter la requête
        if (!$stmt_update->execute()) {
            http_response_code(500);
            echo 'Error updating database: ' . htmlspecialchars($stmt_update->error);
            exit();
        }

        $stmt_update->close();
        $con->close();
        // Traiter le paiement réussi

        echo 'PaymentIntent was successful!';
        break;

    case 'payment_intent.payment_failed':
        $paymentIntent = $event->data->object; // Contient les informations du PaymentIntent
        // Traiter le paiement échoué
        echo 'PaymentIntent failed!';
        break;
}

// Répondre avec un statut 200 pour indiquer que l'événement a été reçu avec succès
http_response_code(200);
?>