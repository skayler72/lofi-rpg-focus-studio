-- ============================================================================
-- Lofi Girl Study & RPG Focus Studio — MySQL / MariaDB Schema
-- Compatible with MySQL 5.7+, MySQL 8.0+, and MariaDB 10.4+ (XAMPP)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `lofi_rpg_studio`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `lofi_rpg_studio`;

CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(40) NOT NULL,
  `email` VARCHAR(190) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_username` (`username`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `user_sessions` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `token_hash` CHAR(64) NOT NULL,
  `device_label` VARCHAR(120) DEFAULT NULL,
  `expires_at` DATETIME NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_sessions_token` (`token_hash`),
  KEY `idx_sessions_user_expires` (`user_id`, `expires_at`),
  CONSTRAINT `fk_sessions_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `user_states` (
  `user_id` INT UNSIGNED NOT NULL,
  `level` INT UNSIGNED NOT NULL DEFAULT 1,
  `xp` INT UNSIGNED NOT NULL DEFAULT 0,
  `gold` INT UNSIGNED NOT NULL DEFAULT 40,
  `vibe` VARCHAR(32) NOT NULL DEFAULT 'evening',
  `lamp_on` TINYINT(1) NOT NULL DEFAULT 1,
  `outfit` VARCHAR(32) NOT NULL DEFAULT 'emerald',
  `hair` VARCHAR(32) NOT NULL DEFAULT 'ponytail',
  `headphones` VARCHAR(32) NOT NULL DEFAULT 'classic',
  `glasses` VARCHAR(32) NOT NULL DEFAULT 'none',
  `station_index` INT UNSIGNED NOT NULL DEFAULT 0,
  `pinned_goal` VARCHAR(120) NOT NULL DEFAULT 'Finish chapter notes & practice problems',
  `unlocked_room` LONGTEXT NOT NULL,
  `equipped_room` LONGTEXT NOT NULL,
  `tasks` LONGTEXT NOT NULL,
  `brain_dump` LONGTEXT NOT NULL,
  `notes` LONGTEXT NOT NULL,
  `spotify` LONGTEXT NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  CONSTRAINT `fk_states_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
