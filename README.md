# 🎧 Lofi Girl Study & RPG Focus Studio

An interactive, cyberpunk Tokyo-themed web study and focus studio combining a Pomodoro timer, RPG progression, procedural lo-fi beats, and customizable room atmospheres.

## ✨ Features
- **Pomodoro Focus Timer:** Structured focus and break sessions to stay productive.
- **RPG Progression & Desk Shop:** Earn rewards as you study and unlock items for your desk.
- **Procedural Lo-Fi Beats & Ambient Mixer:** Multi-track lo-fi audio with mixable background sounds.
- **5 Switchable Atmosphere Modes:** Customize the lighting and mood of the illustrated room, animated character, and sleeping cat.
- **Mobile-Responsive Layout:** Optimized for both desktop and mobile screens.

## 🚀 Live Demo
Open the live site via GitHub Pages: `https://skayler72.github.io/lofi-rpg-focus-studio/`

## 🗄️ MySQL Database & Multi-Device Account Sync (PHP + PDO)
This project includes a lightweight PHP + MySQL backend so users can create an account, sign in from different devices (desktop, laptop, phone), and keep their RPG level, XP, gold, room items, wardrobe, tasks, notes, and Spotify links synced.

### Files Added
- `database/schema.sql` — MySQL/MariaDB schema (`users`, `user_sessions`, `user_states`)
- `api/config.php` — Database connection settings (defaults to XAMPP `127.0.0.1:3306`, DB `lofi_rpg_studio`, user `root`, empty password; override with `api/config.local.php` or environment variables)
- `api/db.php` — PDO MySQL helper & automatic schema bootstrapper
- `api/auth.php` — `register`, `login`, `me`, `logout`, and `logout_all` endpoints
- `api/state.php` — `GET`/`POST` endpoints to load and save user progress

### Running Locally with XAMPP
1. Start **MySQL** (and **Apache** if serving from `C:\xampp\htdocs`) in the XAMPP Control Panel.
2. Open `http://localhost/lofi-rpg-focus-studio/` (or run `php -S 0.0.0.0:8080` in the project folder).
3. Click **Sign In** in the top-right bar to create an account. The database `lofi_rpg_studio` and tables are created automatically on first request (or you can import `database/schema.sql` in phpMyAdmin).
4. To log in from your phone on the same Wi-Fi, visit `http://<YOUR-PC-IP>:8080/` (or `http://<YOUR-PC-IP>/lofi-rpg-focus-studio/`).
