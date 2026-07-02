<?php

header('Content-Type: text/html; charset=utf-8');

// Forcer HTTPS
if (empty($_SERVER['HTTPS']) || $_SERVER['HTTPS'] === 'off') {
    header('Location: https://' . $_SERVER['HTTP_HOST'] . $_SERVER['REQUEST_URI']);
    exit;
}

// Récupérer le nom de domaine de manière dynamique
$domain = $_SERVER['HTTP_HOST'];

// Configuration de la session avec le domaine récupéré
$cookieParams = session_get_cookie_params();

session_set_cookie_params([
    'lifetime' => $cookieParams['lifetime'],
    'path' => $cookieParams['path'],
    'domain' => $domain,
    'secure' => true,       // Assure que le cookie est envoyé uniquement sur des connexions sécurisées HTTPS
    'httponly' => true,    // Rend le cookie accessible uniquement par le protocole HTTP, pas par JavaScript
    'samesite' => 'Lax',   // Aide à protéger contre les attaques CSRF
]);

// Désactiver les identifiants de session dans l'URL et activer uniquement les cookies pour les sessions
ini_set('session.use_only_cookies', 1);

// Démarrage sécurisé de la session
session_start([
    'cookie_lifetime' => 3600, // Durée de vie du cookie est de 1 heure
    'cookie_secure' => true,
    'cookie_httponly' => true,
    'cookie_samesite' => 'Lax',
]);

?>