<?php
/**
 * Database configuration for Lofi RPG Focus Studio.
 * Override defaults by creating api/config.local.php or setting env vars.
 */

$localConfigPath = __DIR__ . '/config.local.php';
$local = file_exists($localConfigPath) ? require $localConfigPath : [];

return [
    'db_host' => $local['db_host'] ?? (getenv('LOFI_DB_HOST') ?: '127.0.0.1'),
    'db_port' => (int) ($local['db_port'] ?? (getenv('LOFI_DB_PORT') ?: 3306)),
    'db_name' => $local['db_name'] ?? (getenv('LOFI_DB_NAME') ?: 'lofi_rpg_studio'),
    'db_user' => $local['db_user'] ?? (getenv('LOFI_DB_USER') ?: 'root'),
    'db_pass' => $local['db_pass'] ?? (getenv('LOFI_DB_PASS') !== false ? getenv('LOFI_DB_PASS') : ''),
    'session_days' => (int) ($local['session_days'] ?? 30),
];
