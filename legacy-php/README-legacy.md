# Welcome to the GITHUB of **adnow\.online**

Adnow\.online is an advertising agency specializing in game servers. The site is **open source**, which means that anyone can propose modifications. Some of these modifications, if relevant and approved, may be integrated into the official site. This way, you can develop new features, share them, and perhaps see your name credited on the official site!

Original site: [https://adnow.online/](https://adnow.online/)

---

![image](https://github.com/user-attachments/assets/b0f0c615-6052-44cb-baa3-f9806d5b63e8)

---

## 🌍 Language

The site is primarily built in **French** 🇫🇷, but it can be easily translated thanks to the built-in translation plugin directly integrated into the site's interface 🌐.

---

## ⚠️ Important Notice

It is **strictly forbidden** to:

* Impersonate the **owner**, **creator**, or **distributor** of the site.
* Use the site or its source code for **personal profit**.

However, **modifications** are **allowed and encouraged** to **improve the site's features**. Each accepted and added feature will be **credited to its author**.

---

## 🔧 Initial Setup

### 1️⃣ OAuth2 Authentication 🔐

Set up **OAuth2** to securely integrate the following services:

* **Google** 🌐
* **Meta** 📘
* **Twitch** 🎮
* **Discord** 💬

Modify the configuration file:

📂 **`/includes/api_tokens.php`**

```php
// ============================
// Section 1 : OAuth2 Credentials
// ============================

// ---- Google OAuth2 ----
$googleClientId     = 'UPDATE_HERE';
$googleOAuthToken   = 'UPDATE_HERE';

// ---- Discord OAuth2 ----
$discordClientId    = 'UPDATE_HERE';
$discordOAuthToken  = 'UPDATE_HERE';

// ---- Twitch OAuth2 ----
$twitchClientId     = 'UPDATE_HERE';
$twitchOAuthToken   = 'UPDATE_HERE';

// ---- Meta (Facebook) OAuth2 ----
$metaClientId       = 'UPDATE_HERE';
$metaOAuthToken     = 'UPDATE_HERE';


// ============================
// Section 2 : Autres API Tokens
// ============================

// ---- Discord Bot ----
$discordBotClientId = 'UPDATE_HERE';
$discordBotToken    = 'UPDATE_HERE';

// ---- Twitch App (Client Credentials Flow) ----
$twitchAppClientId  = 'UPDATE_HERE';
$twitchAppToken     = 'UPDATE_HERE';

// ============================
// Section 3 : Stripe
// ============================

// ---- Stripe Payment ----
$stripeApiKey         = 'UPDATE_HERE';
$stripeEndpointSecret = 'UPDATE_HERE';
```

📂 **`/auth/auth-form-update.php`** (Redirect URIs for OAuth2)

```php
// OAuth2 Configuration for Discord
$redirect_uri_discord = 'https://YOUR_URL/auth/auth-form-update.php?selected_provider=discord';

// OAuth2 Configuration for Google
$redirect_uri_google = 'https://YOUR_URL/auth/auth-form-update.php?selected_provider=google';

// OAuth2 Configuration for Twitch
$redirect_uri_twitch = 'https://YOUR_URL/auth/auth-form-update.php?selected_provider=twitch';

// OAuth2 Configuration for Meta
$redirect_uri_meta = 'https://YOUR_URL/auth/auth-form-update.php?selected_provider=meta';
```

### 2️⃣ Plugins and Bots 🤖

Ensure that **all plugins and bots** correctly point to the site to guarantee smooth interaction between the different parts of the system.

For the **Minecraft plugin**, you can download the **source code** via the following **GitHub**:

➡️ **[GitHub Repository Link](#)**

For the **Discord bot**, you can download the **source code** via the following **GitHub**:

➡️ **[GitHub Repository Link](https://github.com/byadrien0/adnow_discord_bot)**

### 3️⃣ Stripe Integration 💳

📂 **Modify the file `/includes/api_tokens.php`**

---
---

## 🗄️ Database Setup

To set up the database, simply import this SQL file into your MySQL server (or in phpmyadmin)

Modify the configuration file:

📂 **`/includes/database.php`**

```php

define('DB_SERVER', 'YOUR_DB_SERVER');
define('DB_USER', 'YOUR_DB_USER');
define('DB_PASS', 'YOUR_DB_PASS');
define('DB_NAME', 'YOUR_DB_NAME');
$con = mysqli_connect(DB_SERVER, DB_USER, DB_PASS, DB_NAME);
if (!$con) {
    trigger_error("Failed to connect to MySQL: " . mysqli_connect_error(), E_USER_ERROR);
}
```

A **blank database** with all necessary tables is available in the root directory of the project.

📂 **File:** `adnow_with_test_data.sql`

To set up the database, simply import this SQL file into your MySQL server (or in phpMyAdmin).

➡️ The provided database includes a **test user with pre-filled data**.

You can test the site **without being connected to OAuth2**, but with **limited functionalities**. To enable test mode:

1. Go to `📂 /includes/config.php`
2. Uncomment the following lines:

```php
####  TEST ACCOUNT  ####
# $_SESSION['user_id'] = 1;
# $user_id = 1;
```

This will automatically connect all users accessing the site as **User ID 1** (test user).
**⚠️ This mode is strictly for development/testing and must be disabled in production!**

---

## 🛡️ Code Security and Robustness

The site may currently have some **security vulnerabilities**. It is therefore highly recommended to:

* **Review** the entire source code to identify and fix potential vulnerabilities 🔍.
* **Enhance** system robustness by applying best security practices 🔒.

---

## ⚠️ Development Notes

At this stage, there may be some pointing or implementation errors. However, these errors **do not compromise** the overall quality of the project. They are generally **easy to fix** and help establish a solid foundation for future developments:

* **Ad management** 📊
* **Creation of creative advertisements** 🎨

---

## 🤝 Contribution

Feel free to **contribute** or **ask questions** about the project via **issues** or by submitting **pull requests**! 🚀

---

## 👋 Project Participants Credits

* **AurelJo** (6-week internship - 2024)
* **Ay\_Max** (6-week internship - 2024)
* **Original Founder** (**ByAdrien**)

---

## Project Images

![image](https://github.com/user-attachments/assets/b0f0c615-6052-44cb-baa3-f9806d5b63e8)

![image](https://github.com/user-attachments/assets/51651748-65c8-417f-9b48-099817635a98)

![image](https://github.com/user-attachments/assets/3899a9f0-06a0-4ecc-bc11-430f7fffb690)

![image](https://github.com/user-attachments/assets/715bdefa-bace-4ba3-957a-b36b16b26483)

![image](https://github.com/user-attachments/assets/f786a044-52db-4d57-b8f9-fbde2df24287)

![image](https://github.com/user-attachments/assets/096d3b3f-edec-42bf-9dc5-8c5d19c40535)

![image](https://github.com/user-attachments/assets/9f5d784a-1674-47b8-afef-ddc40b8e9b93)

![image](https://github.com/user-attachments/assets/0d881e2f-fbe5-4a3c-9b7f-049e01559fb5)
