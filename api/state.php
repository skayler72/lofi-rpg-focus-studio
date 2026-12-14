<?php
/**
 * User RPG & Studio State Sync API (GET to pull latest, POST/PUT to save).
 */

declare(strict_types=1);

require_once __DIR__ . '/db.php';
sendCorsHeaders();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    $pdo = getPdo();
    $user = requireAuthenticatedUser($pdo);

    if ($method === 'GET') {
        $loaded = loadUserState($pdo, $user['id']);
        jsonResponse([
            'state' => $loaded['state'],
            'updatedAt' => $loaded['updatedAt'],
        ]);
    }

    if ($method === 'POST' || $method === 'PUT') {
        $body = readJsonBody();
        $incomingState = is_array($body['state'] ?? null) ? $body['state'] : $body;
        $updatedAt = saveUserState($pdo, $user['id'], $incomingState);
        jsonResponse([
            'ok' => true,
            'updatedAt' => $updatedAt,
        ]);
    }

    jsonResponse(['error' => 'Method not allowed.'], 405);
} catch (Throwable $e) {
    jsonResponse(['error' => 'Database error: ' . $e->getMessage()], 500);
}
