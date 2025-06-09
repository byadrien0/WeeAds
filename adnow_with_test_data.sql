-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1:3306
-- Généré le : lun. 09 juin 2025 à 14:58
-- Version du serveur : 9.1.0
-- Version de PHP : 8.3.14

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `adnow`
--

-- --------------------------------------------------------

--
-- Structure de la table `affiliates`
--

DROP TABLE IF EXISTS `affiliates`;
CREATE TABLE IF NOT EXISTS `affiliates` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `affiliate_id` int NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `affiliation_date` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `campaigns`
--

DROP TABLE IF EXISTS `campaigns`;
CREATE TABLE IF NOT EXISTS `campaigns` (
  `campaign_id` int NOT NULL AUTO_INCREMENT,
  `nom` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL,
  `logo_url` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL,
  `users_id` int DEFAULT NULL,
  `date_debut` datetime DEFAULT NULL,
  `status` enum('show','hide') CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL DEFAULT 'hide',
  `budget` decimal(10,2) DEFAULT NULL,
  `objectif_cpv` decimal(10,2) DEFAULT NULL,
  `impression_total` int NOT NULL DEFAULT '0',
  `description` text CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci,
  `chat_msg_minecraft` varchar(155) CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci DEFAULT NULL,
  `chat_msg_discord` varchar(155) CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci DEFAULT NULL,
  `chat_msg_twitch` varchar(155) CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL,
  `diff_per_hour` int NOT NULL,
  `link_to` varchar(500) CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL,
  `link_code` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci DEFAULT NULL,
  `app_discord` enum('no','yes') CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci DEFAULT NULL,
  `app_minecraft` enum('no','yes') CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci DEFAULT NULL,
  `app_twitch` enum('no','yes') CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL,
  PRIMARY KEY (`campaign_id`)
) ENGINE=InnoDB AUTO_INCREMENT=54 DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Déchargement des données de la table `campaigns`
--

INSERT INTO `campaigns` (`campaign_id`, `nom`, `logo_url`, `users_id`, `date_debut`, `status`, `budget`, `objectif_cpv`, `impression_total`, `description`, `chat_msg_minecraft`, `chat_msg_discord`, `chat_msg_twitch`, `diff_per_hour`, `link_to`, `link_code`, `app_discord`, `app_minecraft`, `app_twitch`) VALUES
(34, 'AdNow campagne de promotion', '/dashboard/img/campaigns/9875f6487776ab2b.png', 56, '2024-08-31 22:00:00', 'show', 142.50, 1.50, 50000, 'Campagne de promotion pour le site adnow.online, qui permet aux créateurs de serveurs de jeux de monétiser leurs serveurs de manière passive. Le site offre également aux marques une opportunité de visibilité dans un domaine prometteur et encore peu exploité.', '§cMonétisez §evos §bserveurs §a de jeux §6avec §5de la publicité ! §dRejoignez-nous :', 'Monétisez vos serveurs de jeux avec de la publicité ! Rejoignez-nous :', 'Sponsorise ton serveur de jeu et gagne de l\'argent facilement sur', 1, 'https://adnow.online', 'W7df8SaEr', 'yes', 'yes', 'yes');

-- --------------------------------------------------------

--
-- Structure de la table `campaigns_clicks`
--

DROP TABLE IF EXISTS `campaigns_clicks`;
CREATE TABLE IF NOT EXISTS `campaigns_clicks` (
  `id` int NOT NULL AUTO_INCREMENT,
  `link_code` varchar(255) NOT NULL,
  `user_ip` varchar(45) NOT NULL,
  `click_time` datetime NOT NULL,
  `server_id` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9162 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `campaigns_clicks`
--

INSERT INTO `campaigns_clicks` (`id`, `link_code`, `user_ip`, `click_time`, `server_id`) VALUES
(10, 'W7df8SaEr', '78.243.70.148', '2024-09-09 17:46:18', 6),
(11, 'W7df8SaEr', '37.174.191.42', '2024-09-11 12:13:48', NULL),
(12, 'W7df8SaEr', '213.180.203.136', '2024-09-11 12:16:57', NULL),
(13, 'W7df8SaEr', '95.108.213.233', '2024-09-11 12:25:13', NULL),
(14, 'W7df8SaEr', '87.250.224.21', '2024-09-11 12:25:18', NULL),
(15, 'W7df8SaEr', '185.5.69.219', '2024-09-11 12:43:08', NULL),
(16, 'W7df8SaEr', '178.135.22.202', '2024-09-11 12:47:14', NULL),
(17, 'W7df8SaEr', '82.51.158.184', '2024-09-11 12:52:44', NULL),
(18, 'W7df8SaEr', '80.187.84.6', '2024-09-11 12:53:12', NULL),
(19, 'W7df8SaEr', '79.19.52.15', '2024-09-11 12:53:26', NULL),
(20, 'W7df8SaEr', '86.145.174.81', '2024-09-11 12:53:55', NULL),
(9151, 'W7df8SaEr', '35.196.132.85', '2025-06-09 05:12:55', 13),
(9152, 'W7df8SaEr', '35.237.4.214', '2025-06-09 06:12:55', 13),
(9153, 'W7df8SaEr', '35.196.132.85', '2025-06-09 07:12:55', 13),
(9154, 'W7df8SaEr', '35.237.4.214', '2025-06-09 08:12:55', 13),
(9155, 'W7df8SaEr', '35.196.132.85', '2025-06-09 09:12:55', 13),
(9156, 'W7df8SaEr', '35.227.62.178', '2025-06-09 10:12:55', 13),
(9157, 'W7df8SaEr', '35.227.62.178', '2025-06-09 11:12:55', 13),
(9158, 'W7df8SaEr', '35.196.132.85', '2025-06-09 12:09:55', 13),
(9159, 'W7df8SaEr', '35.227.62.178', '2025-06-09 12:40:37', 13),
(9160, 'W7df8SaEr', '35.227.62.178', '2025-06-09 12:57:37', 16),
(9161, 'W7df8SaEr', '35.227.62.178', '2025-06-09 14:19:37', 16);

-- --------------------------------------------------------

--
-- Structure de la table `campaigns_diffusions`
--

DROP TABLE IF EXISTS `campaigns_diffusions`;
CREATE TABLE IF NOT EXISTS `campaigns_diffusions` (
  `diffusion_id` int NOT NULL AUTO_INCREMENT,
  `campaigns_id` int NOT NULL,
  `server_id` int NOT NULL,
  `app` enum('minecraft','discord','twitch') CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci DEFAULT NULL,
  `date_diffusion` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`diffusion_id`)
) ENGINE=InnoDB AUTO_INCREMENT=109 DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Déchargement des données de la table `campaigns_diffusions`
--

INSERT INTO `campaigns_diffusions` (`diffusion_id`, `campaigns_id`, `server_id`, `app`, `date_diffusion`) VALUES
(1, 1, 1, 'minecraft', '2024-09-05 09:55:21');

-- --------------------------------------------------------

--
-- Structure de la table `campaigns_impression`
--

DROP TABLE IF EXISTS `campaigns_impression`;
CREATE TABLE IF NOT EXISTS `campaigns_impression` (
  `id` int NOT NULL AUTO_INCREMENT,
  `pseudonyme` varchar(255) NOT NULL,
  `server_id` int NOT NULL,
  `campaign_id` int NOT NULL,
  `app` enum('minecraft','discord','twitch') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=11912 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `campaigns_impression`
--

INSERT INTO `campaigns_impression` (`id`, `pseudonyme`, `server_id`, `campaign_id`, `app`, `created_at`) VALUES
(374, 'ad', 6, 34, 'minecraft', '2024-09-05 09:55:46'),
(375, '', 6, 34, 'minecraft', '2024-09-05 09:56:16'),
(376, '', 6, 34, 'minecraft', '2024-07-10 09:56:46'),
(377, '', 6, 34, 'minecraft', '2024-09-05 09:57:16'),
(378, '', 6, 34, 'minecraft', '2024-09-05 09:57:46'),
(379, '', 6, 34, 'minecraft', '2024-09-05 09:58:16'),
(380, '', 6, 34, 'minecraft', '2024-09-05 09:58:46'),
(381, '', 6, 34, 'minecraft', '2024-09-05 09:59:16'),
(382, '', 6, 34, 'minecraft', '2024-09-05 09:59:46'),
(383, '', 6, 34, 'minecraft', '2024-09-05 10:00:16'),
(384, '', 6, 34, 'minecraft', '2024-09-05 10:00:46'),
(11901, 'byadrien', 16, 34, 'discord', '2025-06-09 13:15:36'),
(11902, '', 53, 34, 'minecraft', '2025-06-09 13:16:35'),
(11903, 'byadrien', 16, 34, 'discord', '2025-06-09 13:16:36'),
(11904, '', 53, 34, 'minecraft', '2025-06-09 13:17:35'),
(11905, 'byadrien', 16, 34, 'discord', '2025-06-09 13:17:36'),
(11906, '', 53, 34, 'minecraft', '2025-06-09 13:18:35'),
(11907, 'byadrien', 16, 34, 'discord', '2025-06-09 13:18:36'),
(11908, '', 53, 34, 'minecraft', '2025-06-09 13:19:35'),
(11909, 'byadrien', 16, 34, 'discord', '2025-06-09 13:19:36'),
(11910, 'byadrien', 16, 34, 'discord', '2025-06-09 14:19:37'),
(11911, '', 53, 34, 'minecraft', '2025-06-09 14:19:40');

-- --------------------------------------------------------

--
-- Structure de la table `campaigns_messages`
--

DROP TABLE IF EXISTS `campaigns_messages`;
CREATE TABLE IF NOT EXISTS `campaigns_messages` (
  `id` int NOT NULL AUTO_INCREMENT,
  `campaign_id` int NOT NULL,
  `server_id` int NOT NULL,
  `app` enum('minecraft','discord','twitch') CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=22014 DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Déchargement des données de la table `campaigns_messages`
--

INSERT INTO `campaigns_messages` (`id`, `campaign_id`, `server_id`, `app`, `created_at`) VALUES
(1531, 34, 6, 'minecraft', '2024-09-05 09:55:46'),
(1532, 34, 6, 'minecraft', '2024-09-05 09:56:16'),
(1533, 34, 6, 'minecraft', '2024-09-05 09:56:46'),
(1534, 34, 6, 'minecraft', '2024-09-05 09:57:16'),
(1535, 34, 6, 'minecraft', '2024-09-05 09:57:46'),
(1536, 34, 6, 'minecraft', '2024-09-05 09:58:16'),
(1537, 34, 6, 'minecraft', '2024-09-05 09:58:46'),
(1538, 34, 6, 'minecraft', '2024-09-05 09:59:16'),
(1539, 34, 6, 'minecraft', '2024-09-05 09:59:46'),
(1540, 34, 6, 'minecraft', '2024-09-05 10:00:16'),
(1541, 34, 6, 'minecraft', '2024-09-05 10:00:46'),
(22003, 34, 16, 'discord', '2025-06-09 13:15:36'),
(22004, 34, 53, 'minecraft', '2025-06-09 13:16:35'),
(22005, 34, 16, 'discord', '2025-06-09 13:16:36'),
(22006, 34, 53, 'minecraft', '2025-06-09 13:17:35'),
(22007, 34, 16, 'discord', '2025-06-09 13:17:36'),
(22008, 34, 53, 'minecraft', '2025-06-09 13:18:35'),
(22009, 34, 16, 'discord', '2025-06-09 13:18:36'),
(22010, 34, 53, 'minecraft', '2025-06-09 13:19:35'),
(22011, 34, 16, 'discord', '2025-06-09 13:19:36'),
(22012, 34, 16, 'discord', '2025-06-09 14:19:36'),
(22013, 34, 53, 'minecraft', '2025-06-09 14:19:40');

-- --------------------------------------------------------

--
-- Structure de la table `commands`
--

DROP TABLE IF EXISTS `commands`;
CREATE TABLE IF NOT EXISTS `commands` (
  `id` int NOT NULL AUTO_INCREMENT,
  `command` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `server_id` int NOT NULL,
  `ip` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `executed` tinyint(1) NOT NULL,
  `execution_time` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `command_order` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `commands`
--

INSERT INTO `commands` (`id`, `command`, `server_id`, `ip`, `executed`, `execution_time`, `command_order`) VALUES
(1, 'time set day', 2, '192.168.56.1', 0, '2024-05-27 09:40:13', 0);

-- --------------------------------------------------------

--
-- Structure de la table `erreurs`
--

DROP TABLE IF EXISTS `erreurs`;
CREATE TABLE IF NOT EXISTS `erreurs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `errno` int DEFAULT NULL,
  `errstr` text CHARACTER SET latin1 COLLATE latin1_swedish_ci,
  `errfile` text CHARACTER SET latin1 COLLATE latin1_swedish_ci,
  `errline` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9052 DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Structure de la table `grade`
--

DROP TABLE IF EXISTS `grade`;
CREATE TABLE IF NOT EXISTS `grade` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nom` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Déchargement des données de la table `grade`
--

INSERT INTO `grade` (`id`, `nom`, `created_at`) VALUES
(1, 'Admin', '2024-05-28 10:20:14'),
(2, 'Membre', '2024-05-28 10:20:14'),
(3, 'Modérateur', '2024-05-28 10:20:14'),
(4, 'Client', '2024-05-28 10:20:14'),
(5, 'Partenaire', '2024-05-28 10:20:14');

-- --------------------------------------------------------

--
-- Structure de la table `money`
--

DROP TABLE IF EXISTS `money`;
CREATE TABLE IF NOT EXISTS `money` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `montant` decimal(19,2) NOT NULL,
  `reason` varchar(30) CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL,
  `date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=51 DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
CREATE TABLE IF NOT EXISTS `notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `no_connect_ip` varchar(150) CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci DEFAULT NULL,
  `no_connect_user_id` varchar(150) CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci DEFAULT NULL,
  `message` text CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `statut` enum('Succès','Erreur','Attention','Email') CHARACTER SET utf8mb3 COLLATE utf8mb3_unicode_ci DEFAULT NULL,
  `view` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=1278 DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Déchargement des données de la table `notifications`
--

INSERT INTO `notifications` (`id`, `user_id`, `no_connect_ip`, `no_connect_user_id`, `message`, `created_at`, `statut`, `view`) VALUES
(642, 41, '78.242.64.129', 'FPPM(Uqwk6Vl', 'Connexion réalisée avec succès !', '2024-09-01 12:39:45', 'Succès', 1),
(643, 41, '78.242.64.129', 'ceh02_nd*yvv', 'Connexion réalisée avec succès !', '2024-09-01 16:14:46', 'Succès', 1),
(644, 41, '78.242.64.129', '$MMUg(wKXV+P', 'Connexion réalisée avec succès !', '2024-09-01 18:22:47', 'Succès', 1),
(645, 41, '37.171.187.220', 'x%h_8sXSqqqM', 'Connexion réalisée avec succès !', '2024-09-03 15:54:29', 'Succès', 1),
(646, 41, '37.171.187.220', '88qps0qn-tgM', 'Connexion réalisée avec succès !', '2024-09-03 17:01:46', 'Succès', 1),
(647, 41, '37.171.187.220', 'Fm0@SIPzcpYO', 'Connexion réalisée avec succès !', '2024-09-03 19:50:17', 'Succès', 1),
(648, 41, '78.242.11.176', '=yfG!t+9(WNq', 'Connexion réalisée avec succès !', '2024-09-04 08:15:52', 'Succès', 1),
(649, 41, '78.242.11.176', 'Daa3@iT@p=(T', 'Connexion réalisée avec succès !', '2024-09-04 10:00:39', 'Succès', 1),
(650, 41, '78.242.11.176', 'GV9UDVz3Wn=F', 'Connexion réalisée avec succès !', '2024-09-04 11:04:02', 'Succès', 1),
(651, 41, '78.242.11.176', '!(r0TNC$gUyB', 'Connexion réalisée avec succès !', '2024-09-04 12:50:12', 'Succès', 1),
(652, 41, '78.242.11.176', 'q88^fkH+NS)3', 'Connexion réalisée avec succès !', '2024-09-04 14:00:11', 'Succès', 1),
(653, 41, '78.242.11.176', 'fwXu=%EgBaP3', 'Connexion réalisée avec succès !', '2024-09-04 15:01:26', 'Succès', 1),
(654, 41, '78.242.11.176', '@9Wo_^YJq)wc', 'Connexion réalisée avec succès !', '2024-09-04 16:14:30', 'Succès', 1),
(655, 41, '78.242.11.176', ')UK_PVMQpAPY', 'Connexion réalisée avec succès !', '2024-09-04 17:21:27', 'Succès', 1),
(656, 56, '78.242.11.176', '4AJQnP3(xO@W', 'Inscription réalisée avec succès !', '2024-09-04 17:22:03', 'Succès', 1),
(657, 56, '78.242.11.176', '&Gg0Ony2n6AD', 'Connexion réalisée avec succès !', '2024-09-04 17:27:26', 'Succès', 1),
(658, 41, '78.242.11.176', 'NnJZjD2LcrhK', 'Connexion réalisée avec succès !', '2024-09-04 17:29:36', 'Succès', 1),
(659, 41, NULL, NULL, 'Vous ne pouvez pas rejoindre votre propre campagne.', '2024-09-04 17:35:37', 'Erreur', 1),
(660, 41, NULL, NULL, 'Vous ne pouvez pas rejoindre votre propre campagne.', '2024-09-04 17:35:44', 'Erreur', 1),
(661, 41, NULL, NULL, 'La campagne a été ajoutée sur l\'ensemble de vos serveurs.', '2024-09-04 17:36:07', 'Succès', 1),
(662, 41, NULL, NULL, 'La campagne a été ajoutée sur l\'ensemble de vos serveurs.', '2024-09-04 17:44:42', 'Succès', 1),
(663, 41, NULL, NULL, 'La campagne est déjà sur vos serveurs.', '2024-09-04 17:44:58', 'Erreur', 1),
(664, 41, NULL, NULL, 'La campagne a été ajoutée sur l\'ensemble de vos serveurs.', '2024-09-04 17:54:27', 'Succès', 1),
(665, 41, NULL, NULL, 'La campagne a été ajoutée sur l\'ensemble de vos serveurs.', '2024-09-04 17:59:22', 'Succès', 1),
(666, 56, NULL, NULL, 'Il est nécessaire d\'avoir au moins un serveur pour pouvoir ajouter des campagnes.', '2024-09-04 17:59:38', 'Erreur', 1),
(667, 41, '78.242.11.176', 'eHRIb(wAO@Ec', 'Connexion réalisée avec succès !', '2024-09-04 18:20:31', 'Succès', 1),
(668, 56, '78.242.11.176', 'Hp0^MJ-xcfqG', 'Connexion réalisée avec succès !', '2024-09-04 18:36:49', 'Succès', 1),
(669, 41, '78.243.208.36', 'u+9JNcdZ3DCS', 'Connexion réalisée avec succès !', '2024-09-05 06:19:53', 'Succès', 1),
(670, 41, '78.243.208.36', 'E8LD%Ys-T(&b', 'Connexion réalisée avec succès !', '2024-09-05 06:23:28', 'Succès', 1),
(671, 41, NULL, NULL, 'La campagne a été ajoutée sur l\'ensemble de vos serveurs.', '2024-09-05 06:54:07', 'Succès', 1),
(672, 41, '78.243.208.36', 'D+h98dKrityA', 'Connexion réalisée avec succès !', '2024-09-05 07:23:32', 'Succès', 1),
(673, 41, '78.243.208.36', 'Tw@$voyYNm7d', 'Connexion réalisée avec succès !', '2024-09-05 09:17:39', 'Succès', 1),
(674, 56, '78.243.208.36', '#n@_mYDPppNg', 'Connexion réalisée avec succès !', '2024-09-05 09:39:37', 'Succès', 1),
(675, 41, NULL, NULL, 'La campagne a été ajoutée sur l\'ensemble de vos serveurs.', '2024-09-05 09:55:21', 'Succès', 1),
(676, 41, '78.243.208.36', '2(95ZPEsxFU6', 'Connexion réalisée avec succès !', '2024-09-05 10:29:06', 'Succès', 1),
(677, 41, '78.243.208.36', 'B8-7ptiBXXap', 'Connexion réalisée avec succès !', '2024-09-05 17:26:53', 'Succès', 1),
(678, 41, '78.243.100.13', '(vX@Ahe3*TP8', 'Connexion réalisée avec succès !', '2024-09-05 19:16:01', 'Succès', 1),
(679, 41, '37.171.171.87', 'QdSY4WdKJkti', 'Connexion réalisée avec succès !', '2024-09-06 08:08:58', 'Succès', 1),
(680, 41, '37.169.191.162', 'ZYJ_)A_)S+Fo', 'Connexion réalisée avec succès !', '2024-09-06 20:24:05', 'Succès', 1),
(681, 41, '37.165.252.188', 'YTq51a*JN02e', 'Connexion réalisée avec succès !', '2024-09-07 08:29:31', 'Succès', 1),
(682, 41, '37.166.64.67', 'H!cnizn&5SAQ', 'Connexion réalisée avec succès !', '2024-09-08 14:27:09', 'Succès', 1),
(683, 41, '37.166.64.67', 'jsG(nzub(Lw*', 'Connexion réalisée avec succès !', '2024-09-08 16:48:13', 'Succès', 1),
(684, 41, '37.166.64.67', '&aAOCgr#siRz', 'Connexion réalisée avec succès !', '2024-09-08 18:00:31', 'Succès', 1),
(685, 41, '37.166.64.67', 'M54-KwnMkp#D', 'Connexion réalisée avec succès !', '2024-09-08 19:06:22', 'Succès', 1),
(686, 41, '78.243.70.148', '^1FuhD(4Rp3X', 'Connexion réalisée avec succès !', '2024-09-09 07:11:09', 'Succès', 1),
(687, 41, '78.243.70.148', 'ky=lILOWnbL!', 'Connexion réalisée avec succès !', '2024-09-09 08:11:43', 'Succès', 1),
(688, 41, '78.243.70.148', 'x1T+JBAFYoma', 'Connexion réalisée avec succès !', '2024-09-09 09:54:46', 'Succès', 1),
(689, 41, '78.243.70.148', 'OzJDQX_dHB_o', 'Connexion réalisée avec succès !', '2024-09-09 10:56:32', 'Succès', 1),
(690, 41, '78.243.70.148', 'BEvMkuM4n6Gu', 'Connexion réalisée avec succès !', '2024-09-09 17:30:56', 'Succès', 1),
(691, 41, '78.243.70.148', 'cYRxNHk4a70d', 'Connexion réalisée avec succès !', '2024-09-09 18:33:33', 'Succès', 1),
(692, 41, '78.243.94.37', 'qZ&PPjXw#FKb', 'Connexion réalisée avec succès !', '2024-09-09 19:44:51', 'Succès', 1),
(693, 41, '37.165.133.41', 'K7NIL(i#_ye3', 'Connexion réalisée avec succès !', '2024-09-10 08:47:50', 'Succès', 1),
(694, 41, '37.165.133.41', 's&TRQ&WesmG5', 'Connexion réalisée avec succès !', '2024-09-10 09:48:38', 'Succès', 1),
(695, 41, '37.165.133.41', 'D8ZlFPh7FvLa', 'Connexion réalisée avec succès !', '2024-09-10 10:49:35', 'Succès', 1),
(696, 41, '37.165.133.41', 'iQiIm#krzo1^', 'Connexion réalisée avec succès !', '2024-09-10 12:45:39', 'Succès', 1),
(697, 41, '37.165.133.41', 'Y+maPFC*QpwN', 'Connexion réalisée avec succès !', '2024-09-10 13:45:42', 'Succès', 1),
(698, 41, '37.165.133.41', 'KJJCkhjAk-7S', 'Connexion réalisée avec succès !', '2024-09-10 15:38:07', 'Succès', 1),
(699, 41, '37.165.133.41', 'OU0p1d05hXWZ', 'Connexion réalisée avec succès !', '2024-09-10 17:01:16', 'Succès', 1),
(700, 41, '37.165.133.41', 'HwfhIsjaQB#C', 'Connexion réalisée avec succès !', '2024-09-10 18:02:39', 'Succès', 1),
(701, 41, '37.165.133.41', 'jkp9zGzyJT2f', 'Connexion réalisée avec succès !', '2024-09-10 19:04:18', 'Succès', 1),
(702, 41, '37.165.150.182', 'fVwg%CCnAzWX', 'Connexion réalisée avec succès !', '2024-09-10 20:18:25', 'Succès', 1),
(703, 41, '37.174.191.42', 'R#TDCcKWq+oX', 'Connexion réalisée avec succès !', '2024-09-11 08:51:49', 'Succès', 1),
(704, 57, '37.174.191.42', 'kABP20-knMS(', 'Inscription réalisée avec succès !', '2024-09-11 09:30:06', 'Succès', 1),
(705, 41, '37.174.191.42', 'ORf13nywd82E', 'Connexion réalisée avec succès !', '2024-09-11 09:51:58', 'Succès', 1),
(706, 41, '37.174.191.42', 'Wv5KlihOD+F!', 'Connexion réalisée avec succès !', '2024-09-11 10:53:30', 'Succès', 1),
(707, 56, '37.174.191.42', 'XVM9O_9XyW9q', 'Connexion réalisée avec succès !', '2024-09-11 11:06:52', 'Succès', 1),
(708, 41, '37.174.191.42', '$&@cSLoF(Rc_', 'Connexion réalisée avec succès !', '2024-09-11 11:56:53', 'Succès', 1),
(709, 58, '185.5.69.219', 'It&QPw72^^&r', 'Inscription réalisée avec succès !', '2024-09-11 12:43:26', 'Succès', 1),
(710, NULL, '54.187.216.72', 'Nu_+vRKwXigh', 'Oops... une erreur est survenue (Type d\'événement non pris en charge)', '2024-09-11 12:44:51', 'Erreur', 0),
(711, NULL, '54.187.205.235', 'zMl&#3-dF5oJ', 'Oops... une erreur est survenue (Type d\'événement non pris en charge)', '2024-09-11 12:44:51', 'Erreur', 0),
(712, NULL, '54.187.205.235', 'Sbho3IFRq13Y', 'Oops... une erreur est survenue (Type d\'événement non pris en charge)', '2024-09-11 12:44:51', 'Erreur', 0),
(713, NULL, '54.187.174.169', '&^r#R3hmWFdJ', 'Oops... une erreur est survenue (Type d\'événement non pris en charge)', '2024-09-11 12:44:53', 'Erreur', 0),
(714, 58, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-11 12:46:30', 'Succès', 1),
(715, NULL, '54.187.174.169', '$ZHmZnTq^bXU', 'Oops... une erreur est survenue (Type d\'événement non pris en charge)', '2024-09-11 12:48:58', 'Erreur', 0),
(716, NULL, '54.187.205.235', 'D-e=i=LUbd^1', 'Oops... une erreur est survenue (Type d\'événement non pris en charge)', '2024-09-11 12:48:58', 'Erreur', 0),
(717, NULL, '54.187.205.235', 'gtBiZlmFcxg=', 'Oops... une erreur est survenue (Type d\'événement non pris en charge)', '2024-09-11 12:48:58', 'Erreur', 0),
(718, NULL, '54.187.205.235', 'Qp=E(^a9Vpxt', 'Oops... une erreur est survenue (Type d\'événement non pris en charge)', '2024-09-11 12:49:00', 'Erreur', 0),
(719, 41, '37.174.191.42', 'aa9@Rqp8Ce*6', 'Connexion réalisée avec succès !', '2024-09-11 13:01:58', 'Succès', 1),
(720, 59, '151.38.126.181', 't_LMD@*PFSTT', 'Inscription réalisée avec succès !', '2024-09-11 13:38:21', 'Succès', 1),
(721, 41, '37.174.191.42', '4Ii)VTpNdR(_', 'Connexion réalisée avec succès !', '2024-09-11 14:03:46', 'Succès', 1),
(722, 41, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-11 14:04:00', 'Succès', 1),
(723, 41, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2024-09-11 14:12:31', 'Succès', 1),
(724, 41, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-11 14:33:06', 'Succès', 1),
(725, 41, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-11 14:46:46', 'Succès', 1),
(726, 41, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-11 14:57:56', 'Succès', 1),
(727, 41, '37.174.191.42', '4V$5rgJ(*Ogk', 'Connexion réalisée avec succès !', '2024-09-11 15:04:18', 'Succès', 1),
(728, 41, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-11 15:12:33', 'Succès', 1),
(729, 41, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-09-11 15:59:46', 'Erreur', 1),
(730, 58, '185.5.69.219', 'Nm@ZI%YdTQ(z', 'Connexion réalisée avec succès !', '2024-09-11 16:00:55', 'Succès', 1),
(731, 58, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-09-11 16:01:35', 'Erreur', 1),
(732, 58, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-09-11 16:01:50', 'Erreur', 1),
(733, 41, '37.174.191.42', 'g*FlL1_1fHq$', 'Connexion réalisée avec succès !', '2024-09-11 16:04:52', 'Succès', 1),
(734, 41, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-11 16:22:20', 'Succès', 1),
(735, 41, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-11 16:23:30', 'Succès', 1),
(736, 41, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-11 16:24:11', 'Succès', 1),
(737, 41, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-09-11 16:25:10', 'Erreur', 1),
(738, 56, '37.174.191.42', 'bFpU7W$+p-+v', 'Connexion réalisée avec succès !', '2024-09-11 17:45:43', 'Succès', 1),
(739, 41, '37.174.191.42', 'J-g6bDtzs-6M', 'Connexion réalisée avec succès !', '2024-09-11 18:34:06', 'Succès', 1),
(740, 41, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-11 18:54:56', 'Succès', 1),
(741, 41, NULL, NULL, 'Vous avez atteint le nombre maximum de serveurs autorisés pour ce mois.', '2024-09-11 18:55:00', 'Erreur', 1),
(742, 41, NULL, NULL, 'Vous avez atteint le nombre maximum de serveurs autorisés pour ce mois.', '2024-09-11 18:55:05', 'Erreur', 1),
(743, 41, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-11 18:58:46', 'Succès', 1),
(744, 41, NULL, NULL, 'Vous avez atteint le nombre maximum de serveurs autorisés pour ce mois.', '2024-09-11 18:58:52', 'Erreur', 1),
(745, 41, '37.174.191.42', 'l6QpX!BmN9Ji', 'Connexion réalisée avec succès !', '2024-09-11 20:23:48', 'Succès', 1),
(746, 41, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-09-11 20:24:09', 'Erreur', 1),
(747, 41, '37.174.189.250', 'b8z9WcxNZzzw', 'Connexion réalisée avec succès !', '2024-09-11 21:30:11', 'Succès', 1),
(748, 41, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-11 21:30:20', 'Succès', 1),
(749, 41, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-11 21:34:24', 'Succès', 1),
(750, 41, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-11 21:38:57', 'Succès', 1),
(751, 41, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-11 21:41:25', 'Succès', 1),
(752, 41, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-11 21:45:34', 'Succès', 1),
(753, 41, '37.169.172.139', 'ZPXQXLsWj85_', 'Connexion réalisée avec succès !', '2024-09-12 08:22:12', 'Succès', 1),
(754, 41, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-12 09:05:46', 'Succès', 1),
(755, 41, '37.169.172.139', 'DUcJGrZKk78c', 'Connexion réalisée avec succès !', '2024-09-12 09:14:50', 'Succès', 1),
(756, 41, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-09-12 09:22:49', 'Erreur', 1),
(757, 56, '37.169.172.139', '2afpBaEC=FIR', 'Connexion réalisée avec succès !', '2024-09-12 09:37:50', 'Succès', 1),
(758, 41, '37.169.172.139', '+x_y5%Lk2h22', 'Connexion réalisée avec succès !', '2024-09-12 09:57:48', 'Succès', 1),
(759, 56, '37.169.172.139', 'TLr@guI#bDtN', 'Connexion réalisée avec succès !', '2024-09-12 10:14:45', 'Succès', 1),
(760, 41, '37.169.172.139', 'p_!yE$fCer^i', 'Connexion réalisée avec succès !', '2024-09-12 10:25:22', 'Succès', 1),
(761, 41, '37.169.172.139', 'v4S_fSA0)wXi', 'Connexion réalisée avec succès !', '2024-09-12 13:02:22', 'Succès', 1),
(762, 41, '37.169.172.139', 'fCVs(TtYPP7V', 'Connexion réalisée avec succès !', '2024-09-12 14:02:24', 'Succès', 1),
(763, 56, '37.169.172.139', '%TlPFBjOC9XO', 'Connexion réalisée avec succès !', '2024-09-12 14:35:08', 'Succès', 1),
(764, 60, '86.83.54.8', 'To4JNRTTmmGh', 'Inscription réalisée avec succès !', '2024-09-12 14:42:59', 'Succès', 1),
(765, 60, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-12 14:47:25', 'Succès', 1),
(766, 60, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-09-12 14:49:35', 'Erreur', 1),
(767, 60, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-09-12 14:49:45', 'Erreur', 1),
(768, 60, NULL, NULL, 'La campagne a été ajoutée sur l\'ensemble de vos serveurs.', '2024-09-12 14:50:01', 'Succès', 1),
(769, 60, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-09-12 14:50:17', 'Erreur', 1),
(770, 60, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-09-12 14:50:43', 'Erreur', 1),
(771, 60, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2024-09-12 14:52:29', 'Succès', 1),
(772, 60, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2024-09-12 14:53:43', 'Succès', 1),
(773, 60, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2024-09-12 14:54:14', 'Succès', 1),
(774, 41, '37.169.172.139', 'sW_hY^7BOKJ=', 'Connexion réalisée avec succès !', '2024-09-12 15:02:48', 'Succès', 1),
(775, 41, '37.169.172.139', 'Q3tvm8&xm48M', 'Connexion réalisée avec succès !', '2024-09-12 19:54:27', 'Succès', 1),
(776, 41, '37.167.42.56', 'YFCq288yeP1L', 'Connexion réalisée avec succès !', '2024-09-13 08:57:07', 'Succès', 1),
(777, 41, '37.167.42.56', '(HFERopDnEN1', 'Connexion réalisée avec succès !', '2024-09-13 09:54:29', 'Succès', 1),
(778, 41, '37.167.42.56', '2=$cqYF^gOh_', 'Connexion réalisée avec succès !', '2024-09-13 10:19:30', 'Succès', 1),
(779, 41, '37.167.42.56', 'z3pqQRqQSiB6', 'Connexion réalisée avec succès !', '2024-09-13 19:11:27', 'Succès', 1),
(780, 41, '37.167.42.56', 'MRk!5Z4yOd6f', 'Connexion réalisée avec succès !', '2024-09-13 20:20:20', 'Succès', 1),
(781, 41, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-13 20:20:30', 'Succès', 1),
(782, 41, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-09-13 20:30:29', 'Erreur', 1),
(783, 41, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-13 20:46:57', 'Succès', 1),
(784, 41, '37.165.146.248', 'cnN2YzEcna!q', 'Connexion réalisée avec succès !', '2024-09-13 21:31:47', 'Succès', 1),
(785, 61, '83.8.77.84', '^63wGiIixHp*', 'Inscription réalisée avec succès !', '2024-09-13 23:17:10', 'Succès', 1),
(786, 62, '181.45.137.10', 'kku%Vwddju(-', 'Inscription réalisée avec succès !', '2024-09-14 03:04:18', 'Succès', 1),
(787, 41, '37.174.3.52', 'A!TCE)YM*6UH', 'Connexion réalisée avec succès !', '2024-09-14 09:49:37', 'Succès', 1),
(788, 63, '177.152.178.26', 'EGxNK2NYI9XG', 'Inscription réalisée avec succès !', '2024-09-14 11:49:42', 'Succès', 1),
(789, 64, '136.28.63.5', 'U#=%v1=Cq*rm', 'Inscription réalisée avec succès !', '2024-09-14 13:53:40', 'Succès', 1),
(790, 64, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-14 13:55:04', 'Succès', 1),
(791, 64, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2024-09-14 14:01:30', 'Succès', 1),
(792, 64, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-09-14 14:01:46', 'Erreur', 1),
(793, 64, NULL, NULL, 'La campagne a été ajoutée sur l\'ensemble de vos serveurs.', '2024-09-14 14:02:06', 'Succès', 1),
(794, 64, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-09-14 14:02:10', 'Erreur', 1),
(795, 41, '37.174.3.52', 'OmfX*WRXqSJO', 'Connexion réalisée avec succès !', '2024-09-14 16:23:21', 'Succès', 1),
(796, 41, '37.174.3.52', 'EeT1kNCDTgmi', 'Connexion réalisée avec succès !', '2024-09-14 19:27:16', 'Succès', 1),
(797, 41, '37.174.140.195', 'D^HXuLR2-1v@', 'Connexion réalisée avec succès !', '2024-09-14 21:23:08', 'Succès', 1),
(798, 65, '103.169.187.95', 'uN*Mkb2u74&7', 'Inscription réalisée avec succès !', '2024-09-14 23:18:04', 'Succès', 1),
(799, 65, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-14 23:22:29', 'Succès', 1),
(800, 65, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-09-14 23:29:40', 'Erreur', 1),
(801, 65, '103.169.187.95', 'w&U)XU7^HtNP', 'Connexion réalisée avec succès !', '2024-09-15 07:05:12', 'Succès', 1),
(802, 65, '103.169.187.95', 'UzkjcRIzE2qb', 'Connexion réalisée avec succès !', '2024-09-15 13:13:24', 'Succès', 1),
(803, 41, '78.243.48.7', 'oHLMu8yqpkzX', 'Connexion réalisée avec succès !', '2024-09-15 16:57:24', 'Succès', 1),
(804, 41, NULL, NULL, 'Les données du formulaire ne sont pas complètes.', '2024-09-15 17:00:57', 'Erreur', 1),
(805, 41, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-15 17:08:30', 'Succès', 1),
(806, 41, '78.243.48.7', 'z2nuCBK)2++)', 'Connexion réalisée avec succès !', '2024-09-15 17:48:26', 'Succès', 1),
(807, 65, '103.169.187.95', 'e)$FicSybM&d', 'Connexion réalisée avec succès !', '2024-09-17 17:47:56', 'Succès', 1),
(808, 65, NULL, NULL, 'La campagne a été ajoutée sur l\'ensemble de vos serveurs.', '2024-09-17 17:50:38', 'Succès', 1),
(809, 65, NULL, NULL, 'Le serveur a été ajouté avec succès.', '2024-09-17 17:52:29', 'Succès', 1),
(810, 41, '37.174.101.191', ')c_qCfafyf9q', 'Connexion réalisée avec succès !', '2024-09-19 18:51:44', 'Succès', 1),
(811, 65, '103.169.187.95', '7&0NLK4ZyA@K', 'Connexion réalisée avec succès !', '2024-09-23 18:00:51', 'Succès', 1),
(812, 66, '192.116.236.34', '!v=qNuFZ!=jD', 'Inscription réalisée avec succès !', '2024-09-24 07:54:13', 'Succès', 1),
(813, 41, '78.243.227.186', 'q2-FdI)axV3D', 'Connexion réalisée avec succès !', '2024-09-24 18:34:03', 'Succès', 1),
(814, 41, '78.243.227.186', 'V#5%+DZ+^FPt', 'Connexion réalisée avec succès !', '2024-09-24 19:40:38', 'Succès', 1),
(815, 41, '78.243.121.10', 'WGiQn-QDlRp!', 'Connexion réalisée avec succès !', '2024-09-24 20:35:15', 'Succès', 1),
(816, 41, '37.165.92.207', '0%ZbSq5ti_7L', 'Connexion réalisée avec succès !', '2024-09-25 07:19:09', 'Succès', 1),
(817, 41, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2024-09-25 08:10:01', 'Succès', 1),
(818, 41, NULL, NULL, 'Les données du formulaire ne sont pas complètes.', '2024-09-25 08:11:25', 'Erreur', 1),
(819, 41, NULL, NULL, 'Les données du formulaire ne sont pas complètes.', '2024-09-25 08:11:56', 'Erreur', 1),
(820, 41, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2024-09-25 08:14:43', 'Succès', 1),
(821, 41, '37.165.92.207', 'of%d2^FvbHhl', 'Connexion réalisée avec succès !', '2024-09-25 08:19:35', 'Succès', 1),
(822, 41, NULL, NULL, 'Vous avez atteint le nombre maximum de serveurs autorisés pour ce mois.', '2024-09-25 08:26:34', 'Erreur', 1),
(823, 41, NULL, NULL, 'Vous avez atteint le nombre maximum de serveurs autorisés pour ce mois.', '2024-09-25 08:38:04', 'Erreur', 1),
(824, 41, NULL, NULL, 'Le serveur Minecraft a été ajouté avec succès.', '2024-09-25 08:41:17', 'Succès', 1),
(825, 41, NULL, NULL, 'Le serveur Discord a été ajouté avec succès.', '2024-09-25 08:42:17', 'Succès', 1),
(826, 41, NULL, NULL, 'Vous avez atteint le nombre maximum de serveurs Discord autorisés pour ce mois.', '2024-09-25 08:44:20', 'Erreur', 1),
(827, 41, NULL, NULL, 'Vous avez atteint le nombre maximum de serveurs Discord autorisés pour ce mois.', '2024-09-25 08:44:40', 'Erreur', 1),
(828, 41, NULL, NULL, 'Vous avez atteint le nombre maximum de serveurs autorisés pour ce mois.', '2024-09-25 08:45:01', 'Erreur', 1),
(829, 41, NULL, NULL, 'Vous avez atteint le nombre maximum de serveurs autorisés pour ce mois.', '2024-09-25 08:45:18', 'Erreur', 1),
(830, 41, NULL, NULL, 'Le serveur Discord a été ajouté avec succès.', '2024-09-25 08:47:03', 'Succès', 1),
(831, 41, NULL, NULL, 'Vous avez atteint le nombre maximum de serveurs Discord autorisés pour ce mois.', '2024-09-25 09:05:18', 'Erreur', 1),
(832, 41, NULL, NULL, 'Le serveur Discord a été ajouté avec succès.', '2024-09-25 09:05:30', 'Succès', 1),
(833, 41, '37.165.92.207', 'a5sI9PJ_PV*d', 'Connexion réalisée avec succès !', '2024-09-25 09:57:11', 'Succès', 1),
(834, 41, NULL, NULL, 'Vous avez atteint le nombre maximum de serveurs Discord autorisés pour ce mois.', '2024-09-25 10:14:40', 'Erreur', 1),
(835, 41, NULL, NULL, 'Le serveur Discord a été ajouté avec succès.', '2024-09-25 10:15:20', 'Succès', 1),
(836, 41, '37.165.92.207', 'Mk06XGa_yVj0', 'Connexion réalisée avec succès !', '2024-09-25 14:38:25', 'Succès', 1),
(837, 41, '37.165.92.207', 'R2V33qXha6%P', 'Connexion réalisée avec succès !', '2024-09-25 15:47:52', 'Succès', 1),
(838, 41, '37.165.92.207', '-bR^@@BM#1QM', 'Connexion réalisée avec succès !', '2024-09-25 17:21:03', 'Succès', 1),
(839, 65, '103.169.187.95', 'Y+7c*mCeRj6u', 'Connexion réalisée avec succès !', '2024-09-25 20:21:11', 'Succès', 1),
(840, 65, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-09-25 20:31:09', 'Erreur', 1),
(841, 65, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-09-25 20:31:22', 'Erreur', 1),
(842, 65, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-09-25 20:31:31', 'Erreur', 1),
(843, 67, '90.248.253.144', 'bCm(5qEmvT^t', 'Inscription réalisée avec succès !', '2024-10-01 20:12:09', 'Succès', 1),
(844, 67, NULL, NULL, 'Le serveur Minecraft a été ajouté avec succès.', '2024-10-01 20:13:27', 'Succès', 1),
(845, 56, '37.165.186.50', '^U#%wC=(&()=', 'Connexion réalisée avec succès !', '2024-10-03 10:19:25', 'Succès', 1),
(846, 56, '37.165.186.50', 'B@XcY4!5)@f6', 'Connexion réalisée avec succès !', '2024-10-03 12:01:59', 'Succès', 1),
(847, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-10-03 12:05:07', 'Erreur', 1),
(848, 56, '37.165.186.50', 'S!nhRHNa-yoG', 'Connexion réalisée avec succès !', '2024-10-03 13:24:59', 'Succès', 1),
(849, 56, NULL, NULL, 'Le serveur Discord a été ajouté avec succès.', '2024-10-03 13:28:11', 'Succès', 1),
(850, 56, NULL, NULL, 'Le serveur Minecraft a été ajouté avec succès.', '2024-10-03 13:42:47', 'Succès', 1),
(851, 56, '37.165.186.50', 'BHer^d=&c*GU', 'Connexion réalisée avec succès !', '2024-10-03 21:33:12', 'Succès', 1),
(852, 56, '37.174.67.244', 'S#jBvK=qu-Z3', 'Connexion réalisée avec succès !', '2024-10-04 20:33:39', 'Succès', 1),
(853, 68, '179.208.79.201', 'JPGM-AJzuKAr', 'Inscription réalisée avec succès !', '2024-10-15 01:25:56', 'Succès', 1),
(854, 69, '184.144.232.27', 'CtvEUqf%zG&g', 'Inscription réalisée avec succès !', '2024-10-27 00:56:00', 'Succès', 1),
(855, 69, NULL, NULL, 'Il est nécessaire d\'avoir au moins un serveur pour pouvoir ajouter des campagnes.', '2024-10-27 00:56:37', 'Erreur', 1),
(856, 69, NULL, NULL, 'Le serveur Minecraft a été ajouté avec succès.', '2024-10-27 00:58:43', 'Succès', 1),
(857, 69, NULL, NULL, 'La campagne a été ajoutée sur l\'ensemble de vos serveurs.', '2024-10-27 00:58:53', 'Succès', 1),
(858, 69, NULL, NULL, 'La date de naissance doit être au format YYYY-MM-DD.', '2024-10-27 01:04:06', 'Erreur', 1),
(859, 69, NULL, NULL, 'La date de naissance doit être au format YYYY-MM-DD.', '2024-10-27 01:04:26', 'Erreur', 1),
(860, 69, NULL, NULL, 'Données mises à jour avec succès.', '2024-10-27 01:04:47', 'Succès', 1),
(861, 69, NULL, NULL, 'Données mises à jour avec succès.', '2024-10-27 01:04:52', 'Succès', 1),
(862, 56, '92.149.153.231', 'wqvDJR6V)5*j', 'Connexion réalisée avec succès !', '2024-10-29 12:02:20', 'Succès', 1),
(863, 56, '92.149.153.231', 'WZGD=LI)FsRU', 'Connexion réalisée avec succès !', '2024-11-04 15:47:26', 'Succès', 1),
(864, 56, '92.149.153.231', 'WZGD=LI)FsRU', 'Connexion réalisée avec succès !', '2024-11-04 16:41:05', 'Succès', 1),
(865, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-11-04 16:45:12', 'Erreur', 1),
(866, 56, '92.149.153.231', '_=4eN8IXFF5D', 'Connexion réalisée avec succès !', '2024-11-04 16:46:44', 'Succès', 1),
(867, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-11-04 17:00:23', 'Erreur', 1),
(868, 56, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2024-11-04 17:04:37', 'Succès', 1),
(869, 56, '92.149.153.231', '=W2wYEaUSMz%', 'Connexion réalisée avec succès !', '2024-11-04 18:01:31', 'Succès', 1),
(870, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-11-04 18:01:38', 'Erreur', 1),
(871, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-11-04 18:01:49', 'Erreur', 1),
(872, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-11-04 18:32:31', 'Erreur', 1),
(873, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-11-04 18:56:50', 'Erreur', 1),
(874, 56, '92.149.153.231', 'FYn2dv#S^MxF', 'Connexion réalisée avec succès !', '2024-11-04 19:01:37', 'Succès', 1),
(875, 56, '92.149.153.231', 'FYn2dv#S^MxF', 'Connexion réalisée avec succès !', '2024-11-04 19:55:30', 'Succès', 1),
(876, 56, '92.149.153.231', 'd52pJRhd9x)G', 'Connexion réalisée avec succès !', '2024-11-04 20:27:28', 'Succès', 1),
(877, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-11-04 20:35:18', 'Erreur', 1),
(878, 56, '92.149.153.231', 'BCX#x=-VL6qP', 'Connexion réalisée avec succès !', '2024-11-04 21:31:40', 'Succès', 1),
(879, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-11-04 21:31:48', 'Erreur', 1),
(880, 56, '92.149.153.231', 'jesks8xt$*eI', 'Connexion réalisée avec succès !', '2024-11-04 22:32:47', 'Succès', 1),
(881, 56, NULL, NULL, 'Le serveur Minecraft a été ajouté avec succès.', '2024-11-04 22:46:18', 'Succès', 1),
(882, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-11-04 23:14:37', 'Erreur', 1),
(883, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-11-04 23:14:53', 'Erreur', 1),
(884, 56, '92.149.153.231', '3H$o*gEs_io@', 'Connexion réalisée avec succès !', '2024-11-05 09:33:42', 'Succès', 1),
(885, 56, '92.149.153.231', 'Owd))R8ce^As', 'Connexion réalisée avec succès !', '2024-11-05 10:43:41', 'Succès', 1),
(886, 56, '92.149.153.231', 'jJeM46J@#h#q', 'Connexion réalisée avec succès !', '2024-11-05 11:44:45', 'Succès', 1),
(887, 56, '92.149.153.231', 'KJaFzEnjP38i', 'Connexion réalisée avec succès !', '2024-11-05 13:18:44', 'Succès', 1),
(888, 56, '92.149.153.231', 'v+Lv6S28)OtD', 'Connexion réalisée avec succès !', '2024-11-05 14:24:31', 'Succès', 1),
(889, 56, NULL, NULL, 'Détails de la campagne non trouvés.', '2024-11-05 14:24:55', 'Erreur', 1),
(890, 56, '92.149.153.231', 'svXuppL5xnes', 'Connexion réalisée avec succès !', '2024-11-05 15:25:13', 'Succès', 1),
(891, 56, '37.169.148.246', 'ozy0gOO_#TMb', 'Connexion réalisée avec succès !', '2024-11-05 15:35:24', 'Succès', 1),
(892, 56, NULL, NULL, 'Détails de la campagne non trouvés.', '2024-11-05 15:38:45', 'Erreur', 1),
(893, 56, '92.149.153.231', 'FT%ReSB5AQu)', 'Connexion réalisée avec succès !', '2024-11-05 16:31:22', 'Succès', 1),
(894, 56, '92.149.153.231', 'ILN1UQXqaxxI', 'Connexion réalisée avec succès !', '2024-11-05 17:32:37', 'Succès', 1),
(895, 70, '89.245.179.201', 'YqNiAh2K)p5H', 'Inscription réalisée avec succès !', '2024-11-05 17:45:23', 'Succès', 1),
(896, 70, NULL, NULL, 'Le serveur Minecraft a été ajouté avec succès.', '2024-11-05 17:47:02', 'Succès', 1),
(897, 70, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2024-11-05 17:52:00', 'Succès', 1),
(898, 70, NULL, NULL, 'La campagne a été ajoutée sur l\'ensemble de vos serveurs.', '2024-11-05 17:53:01', 'Succès', 1),
(899, 70, '89.245.179.201', '$T7X+c6sFOwZ', 'Connexion réalisée avec succès !', '2024-11-05 18:15:48', 'Succès', 1),
(900, 56, '92.149.153.231', 'dwKuPw)73WPN', 'Connexion réalisée avec succès !', '2024-11-05 19:59:15', 'Succès', 1),
(901, 56, '92.149.153.231', '1@ZhOW(LacGw', 'Connexion réalisée avec succès !', '2024-11-05 20:59:30', 'Succès', 1),
(902, 56, '92.149.153.231', '9!gvNQ-=4M9)', 'Connexion réalisée avec succès !', '2024-11-05 21:59:55', 'Succès', 1),
(903, 56, '92.149.153.231', 'XMLybI3SIghs', 'Connexion réalisée avec succès !', '2024-11-05 23:01:27', 'Succès', 1),
(904, 56, NULL, NULL, 'Vous ne pouvez pas rejoindre votre propre campagne.', '2024-11-05 23:02:55', 'Erreur', 1),
(905, 56, NULL, NULL, 'Aucune campagne trouvée pour l\'ID spécifié.', '2024-11-05 23:41:58', 'Erreur', 1),
(906, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-11-05 23:58:09', 'Erreur', 1),
(907, 56, '92.149.153.231', 'KBH6(-Y!k@+c', 'Connexion réalisée avec succès !', '2024-11-06 00:04:20', 'Succès', 1),
(908, 56, '92.149.153.231', 'qhj98iE9i2Bi', 'Connexion réalisée avec succès !', '2024-11-06 10:19:54', 'Succès', 1),
(909, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-11-06 10:20:03', 'Erreur', 1),
(910, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-11-06 10:46:57', 'Erreur', 1),
(911, 56, '92.149.153.231', '2yLnn09U468d', 'Connexion réalisée avec succès !', '2024-11-06 11:21:19', 'Succès', 1),
(912, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-11-06 11:21:26', 'Erreur', 1),
(913, 56, NULL, NULL, 'Le serveur Minecraft a été ajouté avec succès.', '2024-11-06 11:24:28', 'Succès', 1),
(914, 56, NULL, NULL, 'Le serveur Discord a été ajouté avec succès.', '2024-11-06 11:24:38', 'Succès', 1),
(915, NULL, '92.149.153.231', 'r=C3cQ_!rGVx', 'Vous devez être connecté pour accéder à cette page.', '2024-11-06 12:25:43', 'Erreur', 1),
(916, 56, '92.149.153.231', 'r=C3cQ_!rGVx', 'Connexion réalisée avec succès !', '2024-11-06 12:25:47', 'Succès', 1),
(917, NULL, '92.149.153.231', 'q8n498KYOnH=', 'Vous devez être connecté pour accéder à cette page.', '2024-11-06 13:28:11', 'Erreur', 1),
(918, 56, '92.149.153.231', 'q8n498KYOnH=', 'Connexion réalisée avec succès !', '2024-11-06 13:28:16', 'Succès', 1),
(919, 56, NULL, NULL, 'Vous ne pouvez pas rejoindre votre propre campagne.', '2024-11-06 14:19:06', 'Erreur', 1),
(920, 56, NULL, NULL, 'Vous ne pouvez pas rejoindre votre propre campagne.', '2024-11-06 14:19:13', 'Erreur', 1),
(921, 56, NULL, NULL, 'Vous ne pouvez pas rejoindre votre propre campagne.', '2024-11-06 14:19:29', 'Erreur', 1),
(922, 56, NULL, NULL, 'La campagne est déjà sur vos serveurs.', '2024-11-06 14:20:20', 'Erreur', 1),
(923, 56, NULL, NULL, 'La campagne est déjà sur vos serveurs.', '2024-11-06 14:20:33', 'Erreur', 1),
(924, 56, NULL, NULL, 'La campagne est déjà sur vos serveurs.', '2024-11-06 14:21:03', 'Erreur', 1),
(925, 56, '92.149.153.231', '!Z61RS2k%q9k', 'Connexion réalisée avec succès !', '2024-11-06 14:28:33', 'Succès', 1),
(926, 56, NULL, NULL, 'La campagne est déjà sur vos serveurs. 34 6 minecraft', '2024-11-06 14:29:14', 'Erreur', 1),
(927, 56, NULL, NULL, 'La campagne est déjà sur vos serveurs. 34 6 minecraft', '2024-11-06 14:32:40', 'Erreur', 1),
(928, 56, NULL, NULL, 'La campagne a été ajoutée sur l\'ensemble de vos serveurs.', '2024-11-06 14:36:26', 'Succès', 1),
(929, 56, NULL, NULL, 'La campagne a été ajoutée sur l\'ensemble de vos serveurs.', '2024-11-06 14:40:27', 'Succès', 1),
(930, 56, NULL, NULL, 'La campagne a été ajoutée sur l\'ensemble de vos serveurs.', '2024-11-06 14:41:16', 'Succès', 1),
(931, 56, NULL, NULL, 'La campagne a été ajoutée sur l\'ensemble de vos serveurs.', '2024-11-06 14:41:26', 'Succès', 1),
(932, 56, NULL, NULL, 'La campagne a été ajoutée sur l\'ensemble de vos serveurs.', '2024-11-06 14:52:57', 'Succès', 1),
(933, 56, NULL, NULL, 'La campagne a été ajoutée sur l\'ensemble de vos serveurs.', '2024-11-06 14:54:26', 'Succès', 1),
(934, 56, NULL, NULL, 'La campagne a été ajoutée sur l\'ensemble de vos serveurs.', '2024-11-06 14:55:28', 'Succès', 1),
(935, 56, NULL, NULL, 'La campagne est déjà sur vos serveurs. 34 1 discord', '2024-11-06 14:55:51', 'Erreur', 1),
(936, 56, NULL, NULL, 'Un serveur spécifique doit être sélectionné pour ajouter la campagne.', '2024-11-06 15:02:15', 'Erreur', 1),
(937, 56, NULL, NULL, 'Un serveur spécifique doit être sélectionné pour ajouter la campagne.', '2024-11-06 15:02:27', 'Erreur', 1),
(938, 56, NULL, NULL, 'Un serveur spécifique doit être sélectionné pour ajouter la campagne.', '2024-11-06 15:02:36', 'Erreur', 1),
(939, 56, NULL, NULL, 'Un serveur spécifique doit être sélectionné pour ajouter la campagne.', '2024-11-06 15:04:22', 'Erreur', 1),
(940, 56, NULL, NULL, 'Le serveur sélectionné n\'existe pas ou ne vous appartient pas.', '2024-11-06 15:04:53', 'Erreur', 1),
(941, 56, NULL, NULL, 'Le serveur sélectionné n\'existe pas ou ne vous appartient pas.', '2024-11-06 15:06:26', 'Erreur', 1),
(942, 56, '92.149.153.231', 'PfyAyZ4dSk_^', 'Connexion réalisée avec succès !', '2024-11-06 18:34:00', 'Succès', 1),
(943, 56, NULL, NULL, 'Le serveur sélectionné n\'existe pas ou ne vous appartient pas.', '2024-11-06 18:35:27', 'Erreur', 1),
(944, 56, NULL, NULL, 'Le serveur sélectionné n\'existe pas ou ne vous appartient pas. 34 56', '2024-11-06 18:37:01', 'Erreur', 1),
(945, 56, NULL, NULL, 'Le serveur sélectionné n\'existe pas ou ne vous appartient pas. 1002589501874511902 56', '2024-11-06 18:39:36', 'Erreur', 1),
(946, 56, NULL, NULL, 'La campagne a été ajoutée au serveur sélectionné.', '2024-11-06 18:40:56', 'Succès', 1),
(947, 56, NULL, NULL, 'Le serveur sélectionné n\'existe pas ou ne vous appartient pas. 34 56', '2024-11-06 18:43:21', 'Erreur', 1),
(948, 56, '92.149.153.231', 'Pf)^jubkMAt%', 'Connexion réalisée avec succès !', '2024-11-06 20:36:42', 'Succès', 1),
(949, NULL, '92.149.153.231', 'nHeU5JPS*g)d', 'Vous devez être connecté pour accéder à cette page.', '2024-11-06 21:52:06', 'Erreur', 1),
(950, 56, '92.149.153.231', 'nHeU5JPS*g)d', 'Connexion réalisée avec succès !', '2024-11-06 21:53:10', 'Succès', 1),
(951, 56, NULL, NULL, 'La campagne a été ajoutée au serveur sélectionné.', '2024-11-06 22:04:36', 'Succès', 1),
(952, 56, '78.242.101.91', 'vzseKdT3)T3G', 'Connexion réalisée avec succès !', '2024-11-07 10:02:57', 'Succès', 1),
(953, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-11-07 10:03:39', 'Erreur', 1),
(954, 56, '92.149.153.231', 'h+2-QcQOz0PB', 'Connexion réalisée avec succès !', '2024-11-08 10:32:16', 'Succès', 1),
(955, 56, NULL, NULL, 'Le serveur Discord a été ajouté avec succès.', '2024-11-08 10:36:32', 'Succès', 1),
(956, 56, '92.149.153.231', 'jP+d0Todl2V@', 'Connexion réalisée avec succès !', '2024-11-10 21:30:36', 'Succès', 1),
(957, 56, NULL, NULL, 'La campagne a été ajoutée au serveur sélectionné.', '2024-11-10 21:50:17', 'Succès', 1),
(958, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-11-10 21:58:16', 'Erreur', 1),
(959, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-11-10 22:19:15', 'Erreur', 1),
(960, 56, '92.149.153.231', 'u7M5zE@nxK%5', 'Connexion réalisée avec succès !', '2024-11-10 22:34:36', 'Succès', 1),
(961, 56, '92.149.153.231', '2^kZG!ITflzq', 'Connexion réalisée avec succès !', '2024-11-11 09:42:21', 'Succès', 1),
(962, 56, NULL, NULL, 'ID de campagne invalide.', '2024-11-11 10:02:28', 'Erreur', 1),
(963, 56, NULL, NULL, 'ID de campagne invalide.', '2024-11-11 10:02:54', 'Erreur', 1),
(964, 56, NULL, NULL, 'ID de campagne invalide.', '2024-11-11 10:03:24', 'Erreur', 1),
(965, 56, NULL, NULL, 'Le serveur Discord a été ajouté avec succès.', '2024-11-11 10:09:15', 'Succès', 1),
(966, 56, NULL, NULL, 'La campagne a été ajoutée au serveur sélectionné.', '2024-11-11 10:10:44', 'Succès', 1),
(967, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-11-11 10:32:42', 'Erreur', 1),
(968, 56, '92.149.153.231', '*mGf$RrwB#0R', 'Connexion réalisée avec succès !', '2024-11-11 10:49:15', 'Succès', 1),
(969, 56, NULL, NULL, 'Le serveur Discord a été ajouté avec succès.', '2024-11-11 10:58:36', 'Succès', 1),
(970, 56, NULL, NULL, 'La campagne a été ajoutée au serveur sélectionné.', '2024-11-11 10:59:14', 'Succès', 1),
(971, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-11-11 11:00:49', 'Erreur', 1),
(972, 56, '92.149.153.231', '^_!L8Yh)KpmJ', 'Connexion réalisée avec succès !', '2024-11-11 16:59:39', 'Succès', 1),
(973, 71, '182.48.224.132', ')10iqYwdkuNQ', 'Inscription réalisée avec succès !', '2024-11-12 15:38:02', 'Succès', 1),
(974, 56, '92.149.153.231', '#s(xFu0&=^_n', 'Connexion réalisée avec succès !', '2024-11-12 16:47:35', 'Succès', 1),
(975, 56, '37.169.137.70', '+b=sC7!**TZf', 'Connexion réalisée avec succès !', '2024-11-14 11:40:59', 'Succès', 1),
(976, 56, '92.149.153.231', 'HxZq3sAV^9Km', 'Connexion réalisée avec succès !', '2024-11-14 16:48:44', 'Succès', 1),
(977, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-11-14 17:23:30', 'Erreur', 1),
(978, 56, '92.149.153.231', 'S_UblKmnqKSv', 'Connexion réalisée avec succès !', '2024-11-17 21:01:19', 'Succès', 1),
(979, 56, '78.243.225.54', 'XB^WF=rdE)Mk', 'Connexion réalisée avec succès !', '2024-11-22 22:15:39', 'Succès', 1),
(980, 56, '92.149.155.136', '%T8R#^!j)Ir9', 'Connexion réalisée avec succès !', '2024-11-23 11:01:15', 'Succès', 1),
(981, 56, '92.149.155.136', 'K%S+0vO^hDWz', 'Connexion réalisée avec succès !', '2024-11-26 21:04:16', 'Succès', 1),
(982, 56, '92.149.155.136', 'HVE$m4^2d741', 'Connexion réalisée avec succès !', '2024-11-27 10:07:23', 'Succès', 1),
(983, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-11-27 10:07:42', 'Erreur', 1),
(984, 56, '92.149.155.136', 'HVE$m4^2d741', 'Connexion réalisée avec succès !', '2024-11-27 10:50:45', 'Succès', 1),
(985, 56, '92.149.155.136', ')yB-^J8!kKMW', 'Connexion réalisée avec succès !', '2024-11-27 11:08:38', 'Succès', 1),
(986, 56, '92.149.155.136', '(c7I3-uj3qEh', 'Connexion réalisée avec succès !', '2024-12-04 18:29:00', 'Succès', 1),
(987, 72, '88.165.77.88', 'QfdmMD+3yNML', 'Inscription réalisée avec succès !', '2024-12-07 10:59:16', 'Succès', 1),
(988, 72, NULL, NULL, 'Le serveur Discord a été ajouté avec succès.', '2024-12-07 11:00:14', 'Succès', 1),
(989, 72, NULL, NULL, 'La campagne a été ajoutée au serveur sélectionné.', '2024-12-07 11:02:28', 'Succès', 1),
(990, 72, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-12-07 11:04:40', 'Erreur', 1),
(991, 73, '88.165.77.88', 'c8B(a_S*c1vZ', 'Inscription réalisée avec succès !', '2024-12-08 23:11:43', 'Succès', 1),
(992, 72, '88.165.77.88', '7CED-S%hP)RC', 'Connexion réalisée avec succès !', '2024-12-08 23:12:13', 'Succès', 1),
(993, 72, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-12-08 23:12:48', 'Erreur', 1),
(994, 56, '92.149.155.136', 'LBaG_7_no=qz', 'Connexion réalisée avec succès !', '2024-12-09 09:10:04', 'Succès', 1),
(995, 56, '92.149.155.136', 'l@9+SJ#Vj-xh', 'Connexion réalisée avec succès !', '2024-12-16 17:00:11', 'Succès', 1),
(996, 74, '108.248.219.70', 'NprT^zdp2p@I', 'Inscription réalisée avec succès !', '2024-12-17 17:55:41', 'Succès', 1),
(997, 56, '37.170.79.78', '#l^0_K6ilGC@', 'Connexion réalisée avec succès !', '2024-12-18 20:12:32', 'Succès', 1),
(998, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-12-18 20:14:58', 'Erreur', 1),
(999, 75, '103.203.73.204', 'uREKqTt(0cwE', 'Inscription réalisée avec succès !', '2024-12-20 07:54:09', 'Succès', 1),
(1000, 76, '213.146.186.11', 'yETxJ$_GuqSv', 'Inscription réalisée avec succès !', '2024-12-26 22:03:14', 'Succès', 1),
(1001, 76, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-12-26 22:04:05', 'Erreur', 1),
(1002, 77, '109.245.199.76', 'nmAk0-D@z%77', 'Inscription réalisée avec succès !', '2024-12-31 14:30:29', 'Succès', 1),
(1003, 77, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2024-12-31 14:31:03', 'Erreur', 1),
(1004, 78, '92.249.234.8', 'rQ+_yxtah(mC', 'Inscription réalisée avec succès !', '2025-01-05 01:11:17', 'Succès', 1),
(1005, 78, NULL, NULL, 'Veuillez remplir tous les champs correctement.', '2025-01-05 01:12:08', 'Erreur', 1),
(1006, 78, NULL, NULL, 'Le serveur Minecraft a été ajouté avec succès.', '2025-01-05 01:16:15', 'Succès', 1),
(1007, 78, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2025-01-05 01:25:13', 'Succès', 1),
(1008, 78, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2025-01-05 01:27:03', 'Erreur', 1),
(1009, 78, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2025-01-05 01:27:32', 'Erreur', 1),
(1010, 78, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2025-01-05 01:30:24', 'Erreur', 1),
(1011, 79, '88.165.77.88', 'zuY%&Vz(gGV#', 'Inscription réalisée avec succès !', '2025-01-07 10:45:01', 'Succès', 1),
(1012, 73, '88.165.77.88', '!w3^81a57P4e', 'Connexion réalisée avec succès !', '2025-01-07 10:45:22', 'Succès', 1),
(1013, 72, '88.165.77.88', '-*@zpBg=0&$L', 'Connexion réalisée avec succès !', '2025-01-07 10:45:44', 'Succès', 1),
(1014, 80, '157.39.0.254', 'q7I_O+o!w8@%', 'Inscription réalisée avec succès !', '2025-01-09 11:54:53', 'Succès', 1),
(1015, 80, NULL, NULL, 'Le serveur Discord a été ajouté avec succès.', '2025-01-09 11:56:12', 'Succès', 1),
(1016, 80, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2025-01-09 11:56:29', 'Erreur', 1),
(1017, 80, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2025-01-09 11:57:21', 'Succès', 1),
(1018, 80, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2025-01-09 11:57:26', 'Erreur', 1),
(1019, 80, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2025-01-09 11:59:44', 'Succès', 1),
(1020, 80, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2025-01-09 12:00:19', 'Erreur', 1),
(1021, 80, NULL, NULL, 'Le serveur Minecraft a été ajouté avec succès.', '2025-01-09 12:01:51', 'Succès', 1),
(1022, 80, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2025-01-09 12:06:38', 'Succès', 1),
(1023, 80, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2025-01-09 12:06:50', 'Succès', 1),
(1024, 80, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2025-01-09 12:06:55', 'Erreur', 1),
(1025, 80, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2025-01-09 12:08:13', 'Erreur', 1),
(1026, 80, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2025-01-09 12:09:59', 'Succès', 1),
(1027, 80, NULL, NULL, 'La campagne a été ajoutée au serveur sélectionné.', '2025-01-09 12:11:28', 'Succès', 1),
(1028, 80, NULL, NULL, 'La date de naissance doit être au format YYYY-MM-DD.', '2025-01-09 12:11:53', 'Erreur', 1),
(1029, 80, NULL, NULL, 'La date de naissance doit être au format YYYY-MM-DD.', '2025-01-09 12:12:23', 'Erreur', 1),
(1030, 80, NULL, NULL, 'Données mises à jour avec succès.', '2025-01-09 12:12:46', 'Succès', 1),
(1031, 80, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2025-01-09 12:13:35', 'Succès', 1),
(1032, 56, '37.174.227.79', 'kMgZ@v9#-y*h', 'Connexion réalisée avec succès !', '2025-01-11 23:16:00', 'Succès', 1),
(1033, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2025-01-11 23:16:47', 'Erreur', 1),
(1034, 56, '37.166.95.220', '@5NN6uGaO5bC', 'Connexion réalisée avec succès !', '2025-01-12 15:23:56', 'Succès', 1),
(1035, 56, '37.166.17.178', 'pDmilSEPUFhw', 'Connexion réalisée avec succès !', '2025-01-12 22:36:19', 'Succès', 1),
(1036, 56, '37.170.48.128', 'X+LZu%W@mIMi', 'Connexion réalisée avec succès !', '2025-01-14 23:09:59', 'Succès', 1),
(1037, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2025-01-14 23:10:06', 'Erreur', 1),
(1038, 56, '37.171.241.188', 't_&beVnl7_pS', 'Connexion réalisée avec succès !', '2025-01-15 12:55:29', 'Succès', 1),
(1039, 56, '37.174.107.175', 'Q&aAeY&Jy*I5', 'Connexion réalisée avec succès !', '2025-01-16 14:04:07', 'Succès', 1),
(1040, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2025-01-16 14:14:52', 'Erreur', 1),
(1041, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2025-01-16 14:16:00', 'Erreur', 1),
(1042, 56, '37.174.57.7', 'a@@zaV0RaeC(', 'Connexion réalisée avec succès !', '2025-01-16 21:20:18', 'Succès', 1),
(1043, 56, '37.174.57.7', '5-@aW&+&ri!r', 'Connexion réalisée avec succès !', '2025-01-16 23:39:50', 'Succès', 1),
(1044, 56, '37.174.57.7', 'm-4rFhb1+&l(', 'Connexion réalisée avec succès !', '2025-01-17 00:19:11', 'Succès', 1),
(1045, 56, NULL, NULL, 'Cette page est momentanément inaccessible. Merci de revenir plus tard.', '2025-01-17 00:19:33', 'Erreur', 1),
(1046, 56, '37.174.110.78', 'Exp%AnmewTSU', 'Connexion réalisée avec succès !', '2025-01-19 21:33:14', 'Succès', 1),
(1047, 56, '37.170.81.56', '0dv7aCo9bWV1', 'Connexion réalisée avec succès !', '2025-01-21 16:52:38', 'Succès', 1),
(1048, 56, '37.170.81.56', '0dv7aCo9bWV1', 'Connexion réalisée avec succès !', '2025-01-21 16:55:31', 'Succès', 1),
(1049, 56, NULL, NULL, 'Le serveur Minecraft a été ajouté avec succès.', '2025-01-21 16:56:28', 'Succès', 1),
(1050, 56, NULL, NULL, 'Détails de la campagne non trouvés.', '2025-01-21 17:23:41', 'Erreur', 1),
(1051, 56, '37.170.81.56', '3b@f0^NTWLDJ', 'Connexion réalisée avec succès !', '2025-01-21 17:53:12', 'Succès', 1),
(1052, 56, '37.170.81.56', '2sdb6PtyTn2&', 'Connexion réalisée avec succès !', '2025-01-21 18:53:14', 'Succès', 1),
(1053, 56, '37.170.81.56', 'sAO_5%o7Tn)B', 'Connexion réalisée avec succès !', '2025-01-21 19:54:37', 'Succès', 1),
(1054, 56, '37.170.81.56', 'hut2#EY2OEiF', 'Connexion réalisée avec succès !', '2025-01-21 20:54:54', 'Succès', 1),
(1055, 56, NULL, NULL, 'Le serveur Minecraft a été ajouté avec succès.', '2025-01-21 21:19:28', 'Succès', 1),
(1056, 56, NULL, NULL, 'Le serveur Discord a été ajouté avec succès.', '2025-01-21 21:19:45', 'Succès', 1),
(1057, 56, NULL, NULL, 'Le serveur Discord a été ajouté avec succès.', '2025-01-21 21:21:56', 'Succès', 1),
(1058, 56, NULL, NULL, 'Vous avez atteint le nombre maximum de serveurs autorisés pour ce mois.', '2025-01-21 21:22:57', 'Erreur', 1),
(1059, 56, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2025-01-21 21:26:12', 'Succès', 1),
(1060, 56, '37.170.81.56', 'H8rMvzTBESWF', 'Connexion réalisée avec succès !', '2025-01-21 22:41:02', 'Succès', 1),
(1061, 56, '37.169.153.165', ')7z$lBNuCnn%', 'Connexion réalisée avec succès !', '2025-01-22 17:21:44', 'Succès', 1),
(1062, 56, '37.169.153.165', 'ZYka!t*&gg6i', 'Connexion réalisée avec succès !', '2025-01-22 20:52:35', 'Succès', 1),
(1063, 56, '37.169.153.165', 'ZYka!t*&gg6i', 'Connexion réalisée avec succès !', '2025-01-22 20:57:44', 'Succès', 1),
(1064, 56, '78.243.210.14', 'Df!Sd3Zx^tLK', 'Connexion réalisée avec succès !', '2025-01-23 10:33:33', 'Succès', 1),
(1065, 81, '109.42.115.127', 'aj!&=6tqlXf0', 'Inscription réalisée avec succès !', '2025-02-10 17:56:42', 'Succès', 1),
(1066, 82, '82.164.211.50', 'DB-nC#uPcpaD', 'Inscription réalisée avec succès !', '2025-02-24 21:03:24', 'Succès', 1),
(1067, 82, NULL, NULL, 'Le serveur Minecraft a été ajouté avec succès.', '2025-02-24 21:08:13', 'Succès', 1),
(1068, 83, '123.1.109.151', '!r^M=z32&RGI', 'Inscription réalisée avec succès !', '2025-02-26 09:06:29', 'Succès', 1),
(1069, 84, '84.121.102.222', 'r1of=9PdChWz', 'Inscription réalisée avec succès !', '2025-02-27 10:17:56', 'Succès', 1);
INSERT INTO `notifications` (`id`, `user_id`, `no_connect_ip`, `no_connect_user_id`, `message`, `created_at`, `statut`, `view`) VALUES
(1070, 85, '169.150.218.84', 'KV_P)$C2@-*%', 'Inscription réalisée avec succès !', '2025-03-06 12:05:55', 'Succès', 1),
(1071, 85, NULL, NULL, 'Le serveur Minecraft a été ajouté avec succès.', '2025-03-06 12:08:28', 'Succès', 1),
(1072, 85, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2025-03-06 12:15:51', 'Succès', 1),
(1073, 85, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2025-03-06 12:15:55', 'Succès', 1),
(1074, 85, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2025-03-06 12:16:04', 'Succès', 1),
(1075, 56, '37.166.135.208', 'c_aRQ^8ayn(O', 'Connexion réalisée avec succès !', '2025-03-17 11:55:14', 'Succès', 1),
(1076, 86, '78.243.136.219', 'TBzfp9yB-1+G', 'Inscription réalisée avec succès !', '2025-03-28 17:11:55', 'Succès', 1),
(1077, 56, '78.245.14.120', 'uWHgc^qmDjek', 'Connexion réalisée avec succès !', '2025-03-28 17:15:16', 'Succès', 1),
(1078, 56, '78.245.14.120', '8ONyODfv%dP3', 'Connexion réalisée avec succès !', '2025-03-28 18:47:15', 'Succès', 1),
(1079, 56, '78.242.170.143', 'Cy1M7T9j3Lds', 'Connexion réalisée avec succès !', '2025-03-30 17:24:14', 'Succès', 1),
(1080, 56, '37.174.233.161', 'NcBFs7jX8M+b', 'Connexion réalisée avec succès !', '2025-04-02 19:56:19', 'Succès', 1),
(1081, 56, '192.214.207.194', 'UIJiWchF$OD5', 'Connexion réalisée avec succès !', '2025-04-03 14:06:35', 'Succès', 1),
(1082, 56, '192.214.207.194', ')!wKFE^Njl7X', 'Connexion réalisée avec succès !', '2025-04-03 14:48:15', 'Succès', 1),
(1083, 56, '192.214.207.194', 'd0ZtePs6TA^(', 'Connexion réalisée avec succès !', '2025-04-04 08:44:15', 'Succès', 1),
(1084, 86, '37.166.197.102', 'lN8(OhLp#7WE', 'Connexion réalisée avec succès !', '2025-04-06 15:04:19', 'Succès', 1),
(1085, 86, '37.169.123.27', '#FE=#Ejj%L50', 'Connexion réalisée avec succès !', '2025-04-07 09:05:38', 'Succès', 1),
(1086, 87, '79.116.132.5', 'Vh_eAObQXby$', 'Inscription réalisée avec succès !', '2025-04-13 23:06:23', 'Succès', 1),
(1087, 56, '78.242.114.106', 'u)#Q43SM4)79', 'Connexion réalisée avec succès !', '2025-05-13 09:28:22', 'Succès', 1),
(1088, 56, '78.242.114.106', 'o*iW6m1gg6Wz', 'Connexion réalisée avec succès !', '2025-05-13 10:43:14', 'Succès', 1),
(1089, 56, '78.242.114.106', 'g)*BO5wulS26', 'Connexion réalisée avec succès !', '2025-05-13 12:27:17', 'Succès', 1),
(1090, 56, NULL, NULL, 'Le type d\'application doit être spécifié', '2025-05-13 12:40:42', 'Erreur', 1),
(1091, 56, NULL, NULL, 'Un serveur spécifique doit être sélectionné pour ajouter la campagne.', '2025-05-13 12:40:51', 'Erreur', 1),
(1092, 56, NULL, NULL, 'Un serveur spécifique doit être sélectionné pour ajouter la campagne.', '2025-05-13 12:42:37', 'Erreur', 1),
(1093, 56, NULL, NULL, 'Vous ne pouvez pas rejoindre votre propre campagne.', '2025-05-13 12:47:27', 'Erreur', 1),
(1094, 56, NULL, NULL, 'La campagne a été ajoutée au serveur sélectionné.', '2025-05-13 12:48:57', 'Succès', 1),
(1095, 56, '78.242.114.106', 'kk6ka0Fvlm4z', 'Connexion réalisée avec succès !', '2025-05-13 13:29:10', 'Succès', 1),
(1096, 56, '78.242.114.106', 'QzXz3mH#jAdp', 'Connexion réalisée avec succès !', '2025-05-13 15:57:46', 'Succès', 1),
(1097, 56, NULL, NULL, 'Le serveur sélectionné n\'existe pas ou ne vous appartient pas. 53 56', '2025-05-13 16:24:38', 'Erreur', 1),
(1098, 56, NULL, NULL, 'Le serveur sélectionné n\'existe pas ou ne vous appartient pas. 53 56', '2025-05-13 16:29:28', 'Erreur', 1),
(1099, 56, NULL, NULL, 'Le serveur sélectionné n\'existe pas ou ne vous appartient pas. 53 56', '2025-05-13 16:31:15', 'Erreur', 1),
(1100, 56, NULL, NULL, 'Le serveur sélectionné n\'existe pas ou ne vous appartient pas. 53 56', '2025-05-13 16:33:41', 'Erreur', 1),
(1101, 56, NULL, NULL, 'La campagne a été ajoutée au serveur sélectionné.', '2025-05-13 16:34:40', 'Succès', 1),
(1102, 56, '78.242.114.106', 'GlsQ*BZk_n4q', 'Connexion réalisée avec succès !', '2025-05-13 16:36:20', 'Succès', 1),
(1103, 56, '78.242.114.106', 'H6XjjqURllUo', 'Connexion réalisée avec succès !', '2025-05-13 17:40:11', 'Succès', 1),
(1104, 56, '78.242.114.106', 'V_zp%w^%ypLX', 'Connexion réalisée avec succès !', '2025-05-13 18:56:25', 'Succès', 1),
(1105, 56, NULL, NULL, 'Le champ \'campaign_name\' est requis.', '2025-05-13 19:31:56', 'Erreur', 1),
(1106, 56, NULL, NULL, 'Le champ \'campaign_name\' est requis.', '2025-05-13 19:32:19', 'Erreur', 1),
(1107, 56, NULL, NULL, 'Le champ \'logo_url\' est requis.', '2025-05-13 19:46:18', 'Erreur', 1),
(1108, 56, NULL, NULL, 'Le champ \'budget\' est requis.', '2025-05-13 19:51:55', 'Erreur', 1),
(1109, 56, NULL, NULL, 'Le champ \'budget\' est requis.', '2025-05-13 19:54:19', 'Erreur', 1),
(1110, 56, NULL, NULL, 'Campagne ajoutée avec succès.', '2025-05-13 19:54:45', 'Succès', 1),
(1111, 56, '78.242.114.106', 'idt11J=TJkeI', 'Connexion réalisée avec succès !', '2025-05-13 19:59:00', 'Succès', 1),
(1112, 56, NULL, NULL, 'Campagne ajoutée avec succès.', '2025-05-13 19:59:23', 'Succès', 1),
(1113, 56, NULL, NULL, 'Campagne ajoutée avec succès.', '2025-05-13 20:06:16', 'Succès', 1),
(1114, 56, NULL, NULL, 'Campagne ajoutée avec succès.', '2025-05-13 20:08:45', 'Succès', 1),
(1115, 56, NULL, NULL, 'Campagne ajoutée avec succès.', '2025-05-13 20:17:08', 'Succès', 1),
(1116, 56, '78.242.117.149', 'y-ds3sKjWIK@', 'Connexion réalisée avec succès !', '2025-05-13 22:48:33', 'Succès', 1),
(1117, 56, '37.174.101.57', '^&Ld8*KmqCnt', 'Connexion réalisée avec succès !', '2025-05-14 08:00:55', 'Succès', 1),
(1118, 56, NULL, NULL, 'Campagne ajoutée avec succès.', '2025-05-14 08:08:59', 'Succès', 1),
(1119, 56, NULL, NULL, 'La campagne a été ajoutée avec succès au serveur sélectionné.', '2025-05-14 08:26:50', 'Succès', 1),
(1120, 56, NULL, NULL, 'La campagne a été ajoutée avec succès au serveur sélectionné.', '2025-05-14 08:57:32', 'Succès', 1),
(1121, 83, '123.1.101.75', 'Jox&C2ZULren', 'Connexion réalisée avec succès !', '2025-05-14 09:39:30', 'Succès', 1),
(1122, 56, '37.174.101.57', 'CpJo6F2okfse', 'Connexion réalisée avec succès !', '2025-05-14 10:35:05', 'Succès', 1),
(1123, 56, '37.174.96.27', '0#46r6fYgLwz', 'Connexion réalisée avec succès !', '2025-05-14 14:58:02', 'Succès', 1),
(1124, 56, '37.174.30.108', '8K-YV2WGrztx', 'Connexion réalisée avec succès !', '2025-05-14 17:14:04', 'Succès', 1),
(1125, 56, '37.174.30.108', '3x+MX_&iFZn*', 'Connexion réalisée avec succès !', '2025-05-14 18:30:08', 'Succès', 1),
(1126, 56, '37.165.161.58', 'Exs0RTxa^sW(', 'Connexion réalisée avec succès !', '2025-05-14 21:28:00', 'Succès', 1),
(1127, 56, '37.174.213.47', 'WI^s#eu@L5c(', 'Connexion réalisée avec succès !', '2025-05-15 12:00:31', 'Succès', 1),
(1128, 56, '92.184.123.62', 'HG&)o@oyNP!J', 'Connexion réalisée avec succès !', '2025-05-15 16:12:13', 'Succès', 1),
(1129, 56, '78.245.118.22', 'ujcTEog1hEQ9', 'Connexion réalisée avec succès !', '2025-05-17 10:15:47', 'Succès', 1),
(1130, 56, '78.245.121.234', 'HQD_^Ey603tO', 'Connexion réalisée avec succès !', '2025-05-17 13:02:28', 'Succès', 1),
(1131, 56, NULL, NULL, 'Le champ \'campaign_name\' est requis.', '2025-05-17 13:09:48', 'Erreur', 1),
(1132, 56, '78.245.121.234', 'DVfIWW6U%yFd', 'Connexion réalisée avec succès !', '2025-05-17 14:25:38', 'Succès', 1),
(1133, 88, '78.245.121.234', '&1QQom#1LUiJ', 'Inscription réalisée avec succès !', '2025-05-17 14:32:51', 'Succès', 1),
(1134, 88, '78.245.121.234', '9$rr@&=^cu0%', 'Connexion réalisée avec succès !', '2025-05-17 15:27:33', 'Succès', 1),
(1135, 56, '78.245.121.234', '^Y$sIfDT4x+u', 'Connexion réalisée avec succès !', '2025-05-17 15:34:52', 'Succès', 1),
(1136, 88, '78.245.121.234', 'iL@E=tF_e5ip', 'Connexion réalisée avec succès !', '2025-05-17 15:41:22', 'Succès', 1),
(1137, 56, '78.245.121.234', 'vHT^*3qAaMqM', 'Connexion réalisée avec succès !', '2025-05-17 15:58:35', 'Succès', 1),
(1138, 56, '78.245.121.234', '^2qe8zvx-7)g', 'Connexion réalisée avec succès !', '2025-05-17 16:32:29', 'Succès', 1),
(1139, 56, '78.243.196.79', 'NiZyh-zMj%)7', 'Connexion réalisée avec succès !', '2025-05-18 08:55:05', 'Succès', 1),
(1140, 56, '78.242.52.132', 'q^%p2++abA=P', 'Connexion réalisée avec succès !', '2025-05-18 09:29:48', 'Succès', 1),
(1141, 56, '78.242.52.132', 'x=sO9(za#%pV', 'Connexion réalisée avec succès !', '2025-05-18 10:20:32', 'Succès', 1),
(1142, 56, '78.242.52.132', '%dW@h19F@hSY', 'Connexion réalisée avec succès !', '2025-05-18 11:20:52', 'Succès', 1),
(1143, 56, '78.242.52.132', 'KJDo$l_DKwzy', 'Connexion réalisée avec succès !', '2025-05-18 12:30:30', 'Succès', 1),
(1144, 56, NULL, NULL, 'Campagne ajoutée avec succès.', '2025-05-18 12:30:57', 'Succès', 1),
(1145, 56, '78.242.52.132', '02%CS&oV$O(w', 'Connexion réalisée avec succès !', '2025-05-18 13:30:59', 'Succès', 1),
(1146, 56, NULL, NULL, 'Type d\'utilisateur inconnu ou invalide.', '2025-05-18 13:31:12', 'Erreur', 1),
(1147, 56, NULL, NULL, 'Campagne ajoutée avec succès.', '2025-05-18 13:40:06', 'Succès', 1),
(1148, 56, NULL, NULL, 'Aucune campagne trouvée pour l\'ID spécifié.', '2025-05-18 13:45:05', 'Erreur', 1),
(1149, 56, NULL, NULL, 'Campagne ajoutée avec succès.', '2025-05-18 13:56:10', 'Succès', 1),
(1150, 56, NULL, NULL, 'Type d\'utilisateur inconnu ou invalide.', '2025-05-18 14:05:30', 'Erreur', 1),
(1151, 88, '78.242.52.132', '*g1ay2sE2d)E', 'Connexion réalisée avec succès !', '2025-05-18 14:06:52', 'Succès', 1),
(1152, 88, NULL, NULL, 'Campagne ajoutée avec succès.', '2025-05-18 14:09:15', 'Succès', 1),
(1153, 56, '78.242.52.132', 'XiMX1EvpaVSs', 'Connexion réalisée avec succès !', '2025-05-18 14:22:18', 'Succès', 1),
(1154, 56, '78.242.52.132', 'U8A&9z^7Exr(', 'Connexion réalisée avec succès !', '2025-05-18 15:01:39', 'Succès', 1),
(1155, 56, '78.242.52.132', '(uK47q#5@#e%', 'Connexion réalisée avec succès !', '2025-05-18 16:06:12', 'Succès', 1),
(1156, 56, '78.242.52.132', 'wXM7LuO+%MjT', 'Connexion réalisée avec succès !', '2025-05-18 16:58:07', 'Succès', 1),
(1157, 56, NULL, NULL, 'Le serveur Minecraft a été ajouté avec succès.', '2025-05-18 17:39:09', 'Succès', 1),
(1158, 56, '78.242.52.132', 'eGm1AM!QuYV#', 'Connexion réalisée avec succès !', '2025-05-18 18:33:46', 'Succès', 1),
(1159, 56, '78.242.16.215', '4lwTCCj-pEDk', 'Connexion réalisée avec succès !', '2025-05-19 08:31:14', 'Succès', 1),
(1160, 56, '92.184.123.117', '6L1GJ^C8a7At', 'Connexion réalisée avec succès !', '2025-05-19 17:17:49', 'Succès', 1),
(1161, 56, '92.184.123.48', '@a2XW!SzVWFZ', 'Connexion réalisée avec succès !', '2025-05-19 21:56:18', 'Succès', 1),
(1162, 56, '37.166.209.206', '4V_899K4tU(f', 'Connexion réalisée avec succès !', '2025-05-20 16:28:34', 'Succès', 1),
(1163, 56, '37.166.94.186', 'y9NDL-^FrGr!', 'Connexion réalisée avec succès !', '2025-05-20 18:34:24', 'Succès', 1),
(1164, 56, '37.166.94.186', 'EIspAkbTK2Ne', 'Connexion réalisée avec succès !', '2025-05-20 19:34:35', 'Succès', 1),
(1165, 56, '37.166.168.165', 'FTihqEc+K=r)', 'Connexion réalisée avec succès !', '2025-05-21 09:12:13', 'Succès', 1),
(1166, 88, '37.166.168.165', 'KrngLNNslzYi', 'Connexion réalisée avec succès !', '2025-05-21 09:58:55', 'Succès', 1),
(1167, 56, '37.166.168.165', '(xmBm4KUsAOD', 'Connexion réalisée avec succès !', '2025-05-21 10:02:39', 'Succès', 1),
(1168, 56, '37.166.168.165', 'jjq*1DewS9v)', 'Connexion réalisée avec succès !', '2025-05-21 11:14:57', 'Succès', 1),
(1169, 56, '37.166.168.165', '_k%1Y!ZAtoZ*', 'Connexion réalisée avec succès !', '2025-05-21 16:01:14', 'Succès', 1),
(1170, 56, '37.166.168.165', 'mRvzovzBt^$&', 'Connexion réalisée avec succès !', '2025-05-21 17:38:34', 'Succès', 1),
(1171, 88, '37.166.168.165', 'vU_g7YR$XmpL', 'Connexion réalisée avec succès !', '2025-05-21 18:38:42', 'Succès', 1),
(1172, 56, '37.166.168.165', 'ipa%Il)oFdnd', 'Connexion réalisée avec succès !', '2025-05-21 19:29:17', 'Succès', 1),
(1173, 56, '37.166.163.96', 'bdX6TMNNtyB0', 'Connexion réalisée avec succès !', '2025-05-21 22:29:18', 'Succès', 1),
(1174, 56, '37.166.218.109', 'SRPe9kqoFMUT', 'Connexion réalisée avec succès !', '2025-05-22 12:28:54', 'Succès', 1),
(1175, 83, '123.1.102.56', 'kqH)2ukYY5K$', 'Connexion réalisée avec succès !', '2025-05-23 13:15:33', 'Succès', 1),
(1176, 83, NULL, NULL, 'Type d\'utilisateur inconnu ou invalide.', '2025-05-23 13:16:38', 'Erreur', 1),
(1177, 83, NULL, NULL, 'Le champ \'campaign_description\' est requis.', '2025-05-23 13:17:57', 'Erreur', 1),
(1178, 56, '37.171.227.115', '=FrKwSx@aItq', 'Connexion réalisée avec succès !', '2025-05-23 17:43:34', 'Succès', 1),
(1179, 83, '123.1.102.56', 'kvz4rajBS3Hz', 'Connexion réalisée avec succès !', '2025-05-25 05:49:11', 'Succès', 1),
(1180, 83, NULL, NULL, 'Type d\'utilisateur inconnu ou invalide.', '2025-05-25 05:50:50', 'Erreur', 1),
(1181, 83, '123.1.102.56', '_oZJ#OxoU0sz', 'Connexion réalisée avec succès !', '2025-05-25 11:48:54', 'Succès', 1),
(1182, 83, NULL, NULL, 'Type d\'utilisateur inconnu ou invalide.', '2025-05-25 11:50:00', 'Erreur', 1),
(1183, 83, NULL, NULL, 'Le serveur Minecraft a été ajouté avec succès.', '2025-05-25 11:57:49', 'Succès', 1),
(1184, 83, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2025-05-25 11:59:25', 'Succès', 1),
(1185, 83, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2025-05-25 12:18:10', 'Succès', 1),
(1186, 83, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2025-05-25 12:29:56', 'Succès', 1),
(1187, 83, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2025-05-25 12:30:05', 'Succès', 1),
(1188, 83, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2025-05-25 12:30:05', 'Succès', 1),
(1189, 83, '123.1.102.56', 'iQ5$QIbh0C-M', 'Connexion réalisée avec succès !', '2025-05-26 09:51:30', 'Succès', 1),
(1190, 83, NULL, NULL, 'Le serveur Minecraft a été ajouté avec succès.', '2025-05-26 09:52:56', 'Succès', 1),
(1191, 83, '123.1.102.56', 'hk!N%--YLG0l', 'Connexion réalisée avec succès !', '2025-05-26 10:51:56', 'Succès', 1),
(1192, 56, '78.243.119.214', 'wyah-GOZs-A_', 'Connexion réalisée avec succès !', '2025-05-26 14:12:58', 'Succès', 1),
(1193, 56, '78.243.122.136', 'CoeLm#uhH1J%', 'Connexion réalisée avec succès !', '2025-05-26 19:40:25', 'Succès', 1),
(1194, 56, '37.174.28.45', '_vh3td1NHh7L', 'Connexion réalisée avec succès !', '2025-05-27 07:35:10', 'Succès', 1),
(1195, 56, NULL, NULL, 'Échec de la validation de la connexion Twitch (CSRF détecté).', '2025-05-27 08:32:19', 'Erreur', 1),
(1196, 56, '37.174.28.45', 't@DTB0^K%C%D', 'Connexion réalisée avec succès !', '2025-05-27 08:33:15', 'Succès', 1),
(1197, 56, NULL, NULL, 'Échec de la validation de la connexion Twitch (CSRF détecté).', '2025-05-27 08:33:29', 'Erreur', 1),
(1198, 56, NULL, NULL, 'Échec de la validation de la connexion Twitch (CSRF détecté).', '2025-05-27 08:34:34', 'Erreur', 1),
(1199, 56, NULL, NULL, 'Échec de la validation de la connexion Twitch (CSRF détecté).', '2025-05-27 08:35:34', 'Erreur', 1),
(1200, 56, NULL, NULL, 'Échec de la validation de la connexion Twitch (CSRF détecté).', '2025-05-27 08:38:11', 'Erreur', 1),
(1201, 56, NULL, NULL, 'Échec de la validation de la connexion Twitch (CSRF détecté).', '2025-05-27 08:38:33', 'Erreur', 1),
(1202, 56, NULL, NULL, 'Échec de la validation de la connexion Twitch (CSRF détecté).', '2025-05-27 08:39:33', 'Erreur', 1),
(1203, 56, NULL, NULL, 'Échec de la validation de la connexion Twitch (CSRF détecté).', '2025-05-27 08:39:54', 'Erreur', 1),
(1204, 56, NULL, NULL, 'Échec de la validation de la connexion Twitch (CSRF détecté).', '2025-05-27 08:40:54', 'Erreur', 1),
(1205, 56, NULL, NULL, 'Échec de la validation de la connexion Twitch (CSRF détecté).', '2025-05-27 08:42:59', 'Erreur', 1),
(1206, 56, NULL, NULL, 'Erreur lors de la récupération du token Twitch.', '2025-05-27 08:42:59', 'Erreur', 1),
(1207, 56, NULL, NULL, 'Erreur lors de la récupération du token Twitch.', '2025-05-27 08:43:29', 'Erreur', 1),
(1208, 56, NULL, NULL, 'Échec de la validation de la connexion Twitch (CSRF détecté).', '2025-05-27 08:44:05', 'Erreur', 1),
(1209, 56, NULL, NULL, 'Erreur lors de la récupération du token Twitch.', '2025-05-27 08:45:41', 'Erreur', 1),
(1210, 56, NULL, NULL, 'Erreur lors de la récupération du token Twitch.', '2025-05-27 08:48:37', 'Erreur', 1),
(1211, 56, NULL, NULL, 'Erreur lors de la récupération du token Twitch.', '2025-05-27 08:50:22', 'Erreur', 1),
(1212, 56, NULL, NULL, 'Erreur lors de la récupération du token Twitch.', '2025-05-27 08:52:43', 'Erreur', 1),
(1213, 56, NULL, NULL, 'Erreur lors de la récupération du token Twitch.', '2025-05-27 08:52:55', 'Erreur', 1),
(1214, 56, NULL, NULL, 'Bravo, compte Twitch lié avec succès.', '2025-05-27 09:07:48', 'Succès', 1),
(1215, 56, NULL, NULL, 'Vous avez déjà un compte Twitch lié. Impossible d\'en ajouter un autre.', '2025-05-27 09:09:49', 'Erreur', 1),
(1216, 56, '37.174.28.45', 'nEZ%CDK4K*65', 'Connexion réalisée avec succès !', '2025-05-27 09:33:28', 'Succès', 1),
(1217, 56, '37.174.28.45', '+RuNl#$jPs1X', 'Connexion réalisée avec succès !', '2025-05-27 10:33:43', 'Succès', 1),
(1218, 56, NULL, NULL, 'Erreur de sécurité (state invalide).', '2025-05-27 10:47:56', 'Erreur', 1),
(1219, 56, NULL, NULL, 'Bravo, compte Twitch lié avec succès.', '2025-05-27 10:48:45', 'Succès', 1),
(1220, 56, '37.174.28.45', 'g=&@hiPciABW', 'Connexion réalisée avec succès !', '2025-05-27 15:01:34', 'Succès', 1),
(1221, 56, '78.240.105.107', '_g-BzooU-21T', 'Connexion réalisée avec succès !', '2025-05-27 16:00:22', 'Succès', 1),
(1222, 56, '78.240.105.107', 'd*jcj0EjVXX5', 'Connexion réalisée avec succès !', '2025-05-27 17:09:04', 'Succès', 1),
(1223, 56, NULL, NULL, 'Type d\'application invalide. Seuls \'minecraft\' ou \'discord\' sont autorisés.', '2025-05-27 17:09:17', 'Erreur', 1),
(1224, 56, NULL, NULL, 'Identifiant du serveur manquant ou invalide.', '2025-05-27 17:13:57', 'Erreur', 1),
(1225, 56, NULL, NULL, 'Le serveur sélectionné n\'existe pas ou ne vous appartient pas.', '2025-05-27 17:20:55', 'Erreur', 1),
(1226, 56, NULL, NULL, 'Le serveur sélectionné n\'existe pas ou ne vous appartient pas.', '2025-05-27 17:21:27', 'Erreur', 1),
(1227, 56, NULL, NULL, 'Vous ne pouvez pas rejoindre votre propre campagne.', '2025-05-27 17:23:09', 'Erreur', 1),
(1228, 56, NULL, NULL, 'La campagne a été ajoutée avec succès au serveur sélectionné.', '2025-05-27 17:25:12', 'Succès', 1),
(1229, 56, '78.240.108.99', 'wd0wdfh-6Di7', 'Connexion réalisée avec succès !', '2025-05-27 19:30:42', 'Succès', 1),
(1230, 56, NULL, NULL, 'La campagne est déjà associée à ce serveur.', '2025-05-27 19:42:42', 'Erreur', 1),
(1231, 56, NULL, NULL, 'La campagne est déjà associée à ce serveur.', '2025-05-27 19:46:22', 'Erreur', 1),
(1232, 83, '123.1.102.56', 'jf9-xXIRYuPB', 'Connexion réalisée avec succès !', '2025-05-28 08:05:24', 'Succès', 1),
(1233, 83, NULL, NULL, 'Veuillez remplir tous les champs correctement.', '2025-05-28 08:06:52', 'Erreur', 1),
(1234, 83, NULL, NULL, 'Vous avez atteint le nombre maximum de serveurs autorisés pour ce mois.', '2025-05-28 08:07:08', 'Erreur', 1),
(1235, 83, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2025-05-28 08:07:37', 'Succès', 1),
(1236, 83, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2025-05-28 08:07:46', 'Succès', 1),
(1237, 83, NULL, NULL, 'Le champ \'campaign_description\' est requis.', '2025-05-28 08:10:35', 'Erreur', 1),
(1238, 56, '78.240.216.110', '_6gw=eTaAwg&', 'Connexion réalisée avec succès !', '2025-05-28 08:50:11', 'Succès', 1),
(1239, 56, '78.240.216.110', 'EFa_F9li$DtY', 'Connexion réalisée avec succès !', '2025-05-28 09:50:45', 'Succès', 1),
(1240, 56, NULL, NULL, 'Campagne ajoutée avec succès.', '2025-05-28 10:15:58', 'Succès', 1),
(1241, 56, '78.240.216.110', 'P0u!_49^9CGA', 'Connexion réalisée avec succès !', '2025-05-28 11:53:00', 'Succès', 1),
(1242, 56, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2025-05-28 11:57:21', 'Succès', 1),
(1243, 56, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2025-05-28 11:57:31', 'Succès', 1),
(1244, 56, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2025-05-28 11:58:22', 'Succès', 1),
(1245, 56, '78.240.216.110', 'M9Y&!1BdppXZ', 'Connexion réalisée avec succès !', '2025-05-28 12:53:43', 'Succès', 1),
(1246, 56, '78.240.189.5', '2eVn!l2KbsVX', 'Connexion réalisée avec succès !', '2025-05-29 07:49:52', 'Succès', 1),
(1247, 56, '78.240.79.21', 'TSoZ4QSF7Rn5', 'Connexion réalisée avec succès !', '2025-05-29 08:50:00', 'Succès', 1),
(1248, 56, '78.240.79.21', 'oY#wmsxBx$^h', 'Connexion réalisée avec succès !', '2025-05-29 09:51:48', 'Succès', 1),
(1249, 56, '78.240.79.21', '+gol^FKjBnDv', 'Connexion réalisée avec succès !', '2025-05-29 10:53:59', 'Succès', 1),
(1250, 56, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2025-05-29 11:04:47', 'Succès', 1),
(1251, 56, '78.240.79.21', 'cXymdhUico-U', 'Connexion réalisée avec succès !', '2025-05-29 11:54:17', 'Succès', 1),
(1252, 56, '78.240.79.21', 'Ltg!)fXH&bCQ', 'Connexion réalisée avec succès !', '2025-05-29 13:36:02', 'Succès', 1),
(1253, 56, '92.149.155.136', 'UMb%Qts1jkh-', 'Connexion réalisée avec succès !', '2025-05-30 17:45:30', 'Succès', 1),
(1254, 56, '78.119.130.49', '2(Icw(Y#Bg--', 'Connexion réalisée avec succès !', '2025-05-31 09:21:07', 'Succès', 1),
(1255, 56, '78.243.190.118', '_j4Rb_N%zI&(', 'Connexion réalisée avec succès !', '2025-06-07 16:26:26', 'Succès', 1),
(1256, 56, '78.243.190.58', 'QGV6N@%eMeio', 'Connexion réalisée avec succès !', '2025-06-07 18:11:36', 'Succès', 1),
(1257, 56, '78.243.190.58', '66dmj6)nFRtj', 'Connexion réalisée avec succès !', '2025-06-07 18:48:19', 'Succès', 1),
(1258, 56, '78.243.184.244', 't_JtqPK-Er+a', 'Connexion réalisée avec succès !', '2025-06-07 21:16:16', 'Succès', 1),
(1259, 56, '78.243.25.26', 'H^7Lgpw*lA^5', 'Connexion réalisée avec succès !', '2025-06-08 06:46:52', 'Succès', 1),
(1260, 56, '37.174.5.89', '@d(hm%iCO0A=', 'Connexion réalisée avec succès !', '2025-06-08 19:17:00', 'Succès', 1),
(1261, 56, '37.174.0.165', 'O*oTccpTnPB)', 'Connexion réalisée avec succès !', '2025-06-09 08:06:54', 'Succès', 1),
(1262, 56, '37.174.0.165', 'vi1dl^$hmU+S', 'Connexion réalisée avec succès !', '2025-06-09 10:09:04', 'Succès', 1),
(1263, 56, '37.174.0.165', 'vi1dl^$hmU+S', 'Connexion réalisée avec succès !', '2025-06-09 10:18:22', 'Succès', 1),
(1264, 88, '37.174.0.165', 'QvCDRNEmamA=', 'Connexion réalisée avec succès !', '2025-06-09 10:20:32', 'Succès', 1),
(1265, 56, '37.174.0.165', 'QvCDRNEmamA=', 'Connexion réalisée avec succès !', '2025-06-09 10:20:44', 'Succès', 1),
(1266, 56, NULL, NULL, 'Les données ont été mises à jour avec succès.', '2025-06-09 10:41:06', 'Succès', 1);

-- --------------------------------------------------------

--
-- Structure de la table `purchase`
--

DROP TABLE IF EXISTS `purchase`;
CREATE TABLE IF NOT EXISTS `purchase` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `purchase_date` date NOT NULL,
  `category` enum('campaign','premium') NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `payment_status` enum('pending','cancelled','paid') NOT NULL DEFAULT 'pending',
  `session_id` varchar(255) DEFAULT NULL,
  `payment_method` varchar(250) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `payment_method_type` varchar(50) DEFAULT NULL,
  `purchase_item_id` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=195 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `purchase`
--

INSERT INTO `purchase` (`id`, `user_id`, `purchase_date`, `category`, `price`, `payment_status`, `session_id`, `payment_method`, `payment_method_type`, `purchase_item_id`) VALUES
(188, 56, '2025-05-17', 'campaign', 19.00, 'paid', NULL, 'pm_1RQ5tSDSit6yTJlDc2FZ4QY9', 'card', 34);

-- --------------------------------------------------------

--
-- Structure de la table `servers_discord`
--

DROP TABLE IF EXISTS `servers_discord`;
CREATE TABLE IF NOT EXISTS `servers_discord` (
  `id` int NOT NULL AUTO_INCREMENT,
  `server_id` varchar(155) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `token` varchar(250) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `activate_date` datetime DEFAULT NULL,
  `user_id` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `servers_minecraft`
--

DROP TABLE IF EXISTS `servers_minecraft`;
CREATE TABLE IF NOT EXISTS `servers_minecraft` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nom` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `games` int DEFAULT NULL,
  `adresse_ip` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `port` int DEFAULT NULL,
  `plugin_version` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `server_version` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `website` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `token` varchar(250) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `logo_url` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `activate_date` datetime DEFAULT NULL,
  `user_id` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=63 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `servers_twitch`
--

DROP TABLE IF EXISTS `servers_twitch`;
CREATE TABLE IF NOT EXISTS `servers_twitch` (
  `id` int NOT NULL AUTO_INCREMENT,
  `token` varchar(250) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `broadcaster_type` varchar(250) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_id` int NOT NULL,
  `twitch_id` int NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `users`
--

DROP TABLE IF EXISTS `users`;
CREATE TABLE IF NOT EXISTS `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `acc_date` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `acc_email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `acc_username` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `acc_logo` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `acc_type` enum('discord','google','twitch','meta') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `acc_grade` int NOT NULL DEFAULT '2',
  `acc_affiliate_id` int NOT NULL,
  `acc_provider_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `acc_last_edit` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=89 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `users`
--

INSERT INTO `users` (`id`, `acc_date`, `acc_email`, `acc_username`, `acc_logo`, `acc_type`, `acc_grade`, `acc_affiliate_id`, `acc_provider_id`, `acc_last_edit`) VALUES
(1, '2024-08-09 14:05:44', 'test@your-email.com', 'TestUser', 'https://static-cdn.jtvnw.net/jtv_user_pictures/80365f4f-b545-4340-b8f6-959572d6dd32-profile_image-300x300.png', 'twitch', 2, 44750, '110012647', '2024-08-28 13:42:25');

-- --------------------------------------------------------

--
-- Structure de la table `withdrawal`
--

DROP TABLE IF EXISTS `withdrawal`;
CREATE TABLE IF NOT EXISTS `withdrawal` (
  `withdrawal_id` int NOT NULL AUTO_INCREMENT,
  `user_id_withdrawal` int NOT NULL,
  `amount_withdrawal` decimal(10,2) NOT NULL,
  `payment_method_withdrawal` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `status_withdrawal` enum('pending','approved','rejected') CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'pending',
  `created_at_withdrawal` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`withdrawal_id`)
) ENGINE=MyISAM AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `withdrawal`
--

INSERT INTO `withdrawal` (`withdrawal_id`, `user_id_withdrawal`, `amount_withdrawal`, `payment_method_withdrawal`, `status_withdrawal`, `created_at_withdrawal`) VALUES
(1, 1, 185.65, 'paypal', 'pending', '2024-06-18 10:08:59'),
(2, 1, 185.65, 'paypal', 'approved', '2024-06-18 11:02:46'),
(3, 1, 185.65, 'paypal', 'rejected', '2024-06-18 11:03:58');
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
