<?php
/**
 * Shared PDO MySQL helper, schema bootstrapper, and auth/state utilities.
 */

declare(strict_types=1);

function sendCorsHeaders(): void
{
    header('Content-Type: application/json; charset=utf-8');
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');

    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

function jsonResponse(array $payload, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function readJsonBody(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        jsonResponse(['error' => 'Invalid JSON request body.'], 400);
    }
    return $decoded;
}

function getDbConfig(): array
{
    return require __DIR__ . '/config.php';
}

function getPdo(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $cfg = getDbConfig();
    $host = $cfg['db_host'];
    $port = $cfg['db_port'];
    $dbName = $cfg['db_name'];
    $user = $cfg['db_user'];
    $pass = $cfg['db_pass'];

    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ];

    try {
        $dsn = "mysql:host={$host};port={$port};dbname={$dbName};charset=utf8mb4";
        $pdo = new PDO($dsn, $user, $pass, $options);
    } catch (PDOException $e) {
        // Unknown database (1049): bootstrap database & tables automatically.
        if (strpos($e->getMessage(), '1049') !== false || (int) $e->getCode() === 1049) {
            $serverDsn = "mysql:host={$host};port={$port};charset=utf8mb4";
            $bootstrapPdo = new PDO($serverDsn, $user, $pass, $options);
            $safeDb = str_replace('`', '``', $dbName);
            $bootstrapPdo->exec("CREATE DATABASE IF NOT EXISTS `{$safeDb}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
            $bootstrapPdo->exec("USE `{$safeDb}`");
            ensureSchemaTables($bootstrapPdo);
            $pdo = $bootstrapPdo;
            return $pdo;
        }
        throw $e;
    }

    ensureSchemaTables($pdo);
    return $pdo;
}

function ensureSchemaTables(PDO $pdo): void
{
    static $checked = false;
    if ($checked) {
        return;
    }

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `users` (
          `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
          `username` VARCHAR(40) NOT NULL,
          `email` VARCHAR(190) NOT NULL,
          `password_hash` VARCHAR(255) NOT NULL,
          `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (`id`),
          UNIQUE KEY `uq_users_username` (`username`),
          UNIQUE KEY `uq_users_email` (`email`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    $pdo->exec("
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    $pdo->exec("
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    $checked = true;
}

function getDefaultAppState(): array
{
    return [
        'level' => 1,
        'xp' => 0,
        'gold' => 40,
        'vibe' => 'evening',
        'lampOn' => true,
        'outfit' => 'emerald',
        'hair' => 'ponytail',
        'headphones' => 'classic',
        'glasses' => 'none',
        'unlockedRoom' => ['matcha'],
        'equippedRoom' => ['matcha'],
        'stationIndex' => 0,
        'pinnedGoal' => 'Finish chapter notes & practice problems',
        'tasks' => [
            ['id' => 1, 'text' => "Review today's study notes", 'done' => false],
            ['id' => 2, 'text' => 'Complete 2 deep focus sprints', 'done' => false],
        ],
        'brainDump' => ['Look up Web Audio filter resonance later'],
        'notes' => "## Study Session Notes\n- Keep phone in another room during 25m sprint.\n- Paste any Spotify playlist link or use Lofi Radio for steady background rhythm.",
        'spotify' => [
            'mode' => 'lofi',
            'embedUrl' => 'https://open.spotify.com/playlist/0vvXsWCC9xrXsKd4FyS8kM',
            'embedTitle' => 'Lofi Girl — beats to relax/study to',
            'embedCover' => '',
            'savedLinks' => [],
        ],
    ];
}

function normalizeAppState(array $input): array
{
    $defaults = getDefaultAppState();

    $spotifyIn = is_array($input['spotify'] ?? null) ? $input['spotify'] : [];
    $mode = (string) ($spotifyIn['mode'] ?? $defaults['spotify']['mode']);
    if ($mode === 'spotify_api') {
        $mode = 'spotify_embed';
    }
    if (!in_array($mode, ['lofi', 'spotify_embed', 'local_mp3'], true)) {
        $mode = 'lofi';
    }

    $spotify = [
        'mode' => $mode === 'local_mp3' ? 'lofi' : $mode, // local audio file blobs do not persist across devices
        'embedUrl' => substr((string) ($spotifyIn['embedUrl'] ?? $defaults['spotify']['embedUrl']), 0, 500),
        'embedTitle' => substr((string) ($spotifyIn['embedTitle'] ?? $defaults['spotify']['embedTitle']), 0, 200),
        'embedCover' => substr((string) ($spotifyIn['embedCover'] ?? ''), 0, 500),
        'savedLinks' => is_array($spotifyIn['savedLinks'] ?? null) ? array_values(array_slice($spotifyIn['savedLinks'], 0, 30)) : [],
    ];

    return [
        'level' => max(1, (int) ($input['level'] ?? $defaults['level'])),
        'xp' => max(0, (int) ($input['xp'] ?? $defaults['xp'])),
        'gold' => max(0, (int) ($input['gold'] ?? $defaults['gold'])),
        'vibe' => substr((string) ($input['vibe'] ?? $defaults['vibe']), 0, 32),
        'lampOn' => (bool) ($input['lampOn'] ?? $defaults['lampOn']),
        'outfit' => substr((string) ($input['outfit'] ?? $defaults['outfit']), 0, 32),
        'hair' => substr((string) ($input['hair'] ?? $defaults['hair']), 0, 32),
        'headphones' => substr((string) ($input['headphones'] ?? $defaults['headphones']), 0, 32),
        'glasses' => substr((string) ($input['glasses'] ?? $defaults['glasses']), 0, 32),
        'unlockedRoom' => is_array($input['unlockedRoom'] ?? null) ? array_values($input['unlockedRoom']) : $defaults['unlockedRoom'],
        'equippedRoom' => is_array($input['equippedRoom'] ?? null) ? array_values($input['equippedRoom']) : $defaults['equippedRoom'],
        'stationIndex' => max(0, (int) ($input['stationIndex'] ?? $defaults['stationIndex'])),
        'pinnedGoal' => substr((string) ($input['pinnedGoal'] ?? $defaults['pinnedGoal']), 0, 120),
        'tasks' => is_array($input['tasks'] ?? null) ? array_values($input['tasks']) : $defaults['tasks'],
        'brainDump' => is_array($input['brainDump'] ?? null) ? array_values($input['brainDump']) : $defaults['brainDump'],
        'notes' => (string) ($input['notes'] ?? $defaults['notes']),
        'spotify' => $spotify,
    ];
}

function saveUserState(PDO $pdo, int $userId, array $rawState): string
{
    $state = normalizeAppState($rawState);

    $stmt = $pdo->prepare("
        INSERT INTO `user_states` (
            `user_id`, `level`, `xp`, `gold`, `vibe`, `lamp_on`, `outfit`, `hair`,
            `headphones`, `glasses`, `station_index`, `pinned_goal`,
            `unlocked_room`, `equipped_room`, `tasks`, `brain_dump`, `notes`, `spotify`
        ) VALUES (
            :user_id, :level, :xp, :gold, :vibe, :lamp_on, :outfit, :hair,
            :headphones, :glasses, :station_index, :pinned_goal,
            :unlocked_room, :equipped_room, :tasks, :brain_dump, :notes, :spotify
        )
        ON DUPLICATE KEY UPDATE
            `level` = VALUES(`level`),
            `xp` = VALUES(`xp`),
            `gold` = VALUES(`gold`),
            `vibe` = VALUES(`vibe`),
            `lamp_on` = VALUES(`lamp_on`),
            `outfit` = VALUES(`outfit`),
            `hair` = VALUES(`hair`),
            `headphones` = VALUES(`headphones`),
            `glasses` = VALUES(`glasses`),
            `station_index` = VALUES(`station_index`),
            `pinned_goal` = VALUES(`pinned_goal`),
            `unlocked_room` = VALUES(`unlocked_room`),
            `equipped_room` = VALUES(`equipped_room`),
            `tasks` = VALUES(`tasks`),
            `brain_dump` = VALUES(`brain_dump`),
            `notes` = VALUES(`notes`),
            `spotify` = VALUES(`spotify`)
    ");

    $stmt->execute([
        ':user_id' => $userId,
        ':level' => $state['level'],
        ':xp' => $state['xp'],
        ':gold' => $state['gold'],
        ':vibe' => $state['vibe'],
        ':lamp_on' => $state['lampOn'] ? 1 : 0,
        ':outfit' => $state['outfit'],
        ':hair' => $state['hair'],
        ':headphones' => $state['headphones'],
        ':glasses' => $state['glasses'],
        ':station_index' => $state['stationIndex'],
        ':pinned_goal' => $state['pinnedGoal'],
        ':unlocked_room' => json_encode($state['unlockedRoom'], JSON_UNESCAPED_UNICODE),
        ':equipped_room' => json_encode($state['equippedRoom'], JSON_UNESCAPED_UNICODE),
        ':tasks' => json_encode($state['tasks'], JSON_UNESCAPED_UNICODE),
        ':brain_dump' => json_encode($state['brainDump'], JSON_UNESCAPED_UNICODE),
        ':notes' => $state['notes'],
        ':spotify' => json_encode($state['spotify'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
    ]);

    $tsStmt = $pdo->prepare('SELECT `updated_at` FROM `user_states` WHERE `user_id` = ?');
    $tsStmt->execute([$userId]);
    $row = $tsStmt->fetch();
    return $row ? (string) $row['updated_at'] : gmdate('Y-m-d H:i:s');
}

function loadUserState(PDO $pdo, int $userId): array
{
    $stmt = $pdo->prepare('SELECT * FROM `user_states` WHERE `user_id` = ?');
    $stmt->execute([$userId]);
    $row = $stmt->fetch();

    if (!$row) {
        $defaults = getDefaultAppState();
        $updatedAt = saveUserState($pdo, $userId, $defaults);
        return ['state' => $defaults, 'updatedAt' => $updatedAt];
    }

    $decodedState = [
        'level' => (int) $row['level'],
        'xp' => (int) $row['xp'],
        'gold' => (int) $row['gold'],
        'vibe' => $row['vibe'],
        'lampOn' => (bool) $row['lamp_on'],
        'outfit' => $row['outfit'],
        'hair' => $row['hair'],
        'headphones' => $row['headphones'],
        'glasses' => $row['glasses'],
        'stationIndex' => (int) $row['station_index'],
        'pinnedGoal' => $row['pinned_goal'],
        'unlockedRoom' => json_decode($row['unlocked_room'], true) ?: ['matcha'],
        'equippedRoom' => json_decode($row['equipped_room'], true) ?: ['matcha'],
        'tasks' => json_decode($row['tasks'], true) ?: [],
        'brainDump' => json_decode($row['brain_dump'], true) ?: [],
        'notes' => (string) $row['notes'],
        'spotify' => json_decode($row['spotify'], true) ?: getDefaultAppState()['spotify'],
    ];

    return [
        'state' => normalizeAppState($decodedState),
        'updatedAt' => (string) $row['updated_at'],
    ];
}

function getBearerToken(): ?string
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if ($header === '' && function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
        $header = $headers['Authorization'] ?? $headers['authorization'] ?? '';
    }
    if (preg_match('/Bearer\s+([a-fA-F0-9]{32,128})/', $header, $matches)) {
        return $matches[1];
    }
    return null;
}

function createSessionToken(PDO $pdo, int $userId, string $deviceLabel = ''): string
{
    $cfg = getDbConfig();
    $days = max(1, (int) $cfg['session_days']);
    $rawToken = bin2hex(random_bytes(32));
    $tokenHash = hash('sha256', $rawToken);
    $expiresAt = gmdate('Y-m-d H:i:s', time() + ($days * 86400));
    $cleanDevice = substr(trim($deviceLabel), 0, 120);

    // Opportunistically clean expired sessions for this user.
    $cleanup = $pdo->prepare('DELETE FROM `user_sessions` WHERE `user_id` = ? AND `expires_at` < UTC_TIMESTAMP()');
    $cleanup->execute([$userId]);

    $stmt = $pdo->prepare('
        INSERT INTO `user_sessions` (`user_id`, `token_hash`, `device_label`, `expires_at`)
        VALUES (?, ?, ?, ?)
    ');
    $stmt->execute([$userId, $tokenHash, $cleanDevice !== '' ? $cleanDevice : null, $expiresAt]);

    return $rawToken;
}

function requireAuthenticatedUser(PDO $pdo): array
{
    $token = getBearerToken();
    if ($token === null) {
        jsonResponse(['error' => 'Authentication required.'], 401);
    }

    $tokenHash = hash('sha256', $token);
    $stmt = $pdo->prepare('
        SELECT u.`id`, u.`username`, u.`email`, u.`created_at`, s.`id` AS `session_id`
        FROM `user_sessions` s
        INNER JOIN `users` u ON u.`id` = s.`user_id`
        WHERE s.`token_hash` = ? AND s.`expires_at` >= UTC_TIMESTAMP()
        LIMIT 1
    ');
    $stmt->execute([$tokenHash]);
    $user = $stmt->fetch();

    if (!$user) {
        jsonResponse(['error' => 'Session expired or invalid. Please sign in again.'], 401);
    }

    $user['id'] = (int) $user['id'];
    $user['session_id'] = (int) $user['session_id'];
    $user['token_hash'] = $tokenHash;
    return $user;
}
