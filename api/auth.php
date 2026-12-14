<?php
/**
 * Authentication API: register, login, current user (me), logout, logout_all.
 */

declare(strict_types=1);

require_once __DIR__ . '/db.php';
sendCorsHeaders();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = $_GET['action'] ?? '';

try {
    $pdo = getPdo();

    if ($action === 'register' && $method === 'POST') {
        $body = readJsonBody();
        $username = trim((string) ($body['username'] ?? ''));
        $email = strtolower(trim((string) ($body['email'] ?? '')));
        $password = (string) ($body['password'] ?? '');
        $deviceLabel = (string) ($body['deviceLabel'] ?? ($_SERVER['HTTP_USER_AGENT'] ?? 'Web Browser'));
        $initialState = is_array($body['initialState'] ?? null) ? $body['initialState'] : getDefaultAppState();

        if (!preg_match('/^[a-zA-Z0-9_.-]{3,32}$/', $username)) {
            jsonResponse(['error' => 'Username must be 3-32 characters (letters, numbers, _, ., -).'], 422);
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            jsonResponse(['error' => 'Please enter a valid email address.'], 422);
        }
        if (strlen($password) < 6) {
            jsonResponse(['error' => 'Password must be at least 6 characters.'], 422);
        }

        $dup = $pdo->prepare('SELECT `username`, `email` FROM `users` WHERE `username` = ? OR `email` = ? LIMIT 1');
        $dup->execute([$username, $email]);
        $existing = $dup->fetch();
        if ($existing) {
            $msg = strcasecmp($existing['username'], $username) === 0
                ? 'That username is already taken.'
                : 'An account with that email already exists.';
            jsonResponse(['error' => $msg], 409);
        }

        $hash = password_hash($password, PASSWORD_DEFAULT);

        $pdo->beginTransaction();
        $insert = $pdo->prepare('INSERT INTO `users` (`username`, `email`, `password_hash`) VALUES (?, ?, ?)');
        $insert->execute([$username, $email, $hash]);
        $userId = (int) $pdo->lastInsertId();

        $updatedAt = saveUserState($pdo, $userId, $initialState);
        $token = createSessionToken($pdo, $userId, $deviceLabel);
        $pdo->commit();

        $loaded = loadUserState($pdo, $userId);
        jsonResponse([
            'token' => $token,
            'user' => [
                'id' => $userId,
                'username' => $username,
                'email' => $email,
            ],
            'state' => $loaded['state'],
            'updatedAt' => $updatedAt,
            'deviceCount' => 1,
        ], 201);
    }

    if ($action === 'login' && $method === 'POST') {
        $body = readJsonBody();
        $identifier = trim((string) ($body['identifier'] ?? ''));
        $password = (string) ($body['password'] ?? '');
        $deviceLabel = (string) ($body['deviceLabel'] ?? ($_SERVER['HTTP_USER_AGENT'] ?? 'Web Browser'));

        if ($identifier === '' || $password === '') {
            jsonResponse(['error' => 'Username/email and password are required.'], 422);
        }

        $stmt = $pdo->prepare('
            SELECT `id`, `username`, `email`, `password_hash`
            FROM `users`
            WHERE `username` = ? OR `email` = ?
            LIMIT 1
        ');
        $stmt->execute([$identifier, strtolower($identifier)]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user['password_hash'])) {
            jsonResponse(['error' => 'Invalid username/email or password.'], 401);
        }

        $userId = (int) $user['id'];
        $token = createSessionToken($pdo, $userId, $deviceLabel);
        $loaded = loadUserState($pdo, $userId);

        $cntStmt = $pdo->prepare('SELECT COUNT(*) AS c FROM `user_sessions` WHERE `user_id` = ? AND `expires_at` >= UTC_TIMESTAMP()');
        $cntStmt->execute([$userId]);
        $deviceCount = (int) ($cntStmt->fetch()['c'] ?? 1);

        jsonResponse([
            'token' => $token,
            'user' => [
                'id' => $userId,
                'username' => $user['username'],
                'email' => $user['email'],
            ],
            'state' => $loaded['state'],
            'updatedAt' => $loaded['updatedAt'],
            'deviceCount' => $deviceCount,
        ]);
    }

    if ($action === 'me' && $method === 'GET') {
        $user = requireAuthenticatedUser($pdo);
        $loaded = loadUserState($pdo, $user['id']);

        $cntStmt = $pdo->prepare('SELECT COUNT(*) AS c FROM `user_sessions` WHERE `user_id` = ? AND `expires_at` >= UTC_TIMESTAMP()');
        $cntStmt->execute([$user['id']]);
        $deviceCount = (int) ($cntStmt->fetch()['c'] ?? 1);

        jsonResponse([
            'user' => [
                'id' => $user['id'],
                'username' => $user['username'],
                'email' => $user['email'],
            ],
            'state' => $loaded['state'],
            'updatedAt' => $loaded['updatedAt'],
            'deviceCount' => $deviceCount,
        ]);
    }

    if ($action === 'logout' && $method === 'POST') {
        $user = requireAuthenticatedUser($pdo);
        $del = $pdo->prepare('DELETE FROM `user_sessions` WHERE `id` = ?');
        $del->execute([$user['session_id']]);
        jsonResponse(['ok' => true]);
    }

    if ($action === 'logout_all' && $method === 'POST') {
        $user = requireAuthenticatedUser($pdo);
        $del = $pdo->prepare('DELETE FROM `user_sessions` WHERE `user_id` = ?');
        $del->execute([$user['id']]);
        jsonResponse(['ok' => true]);
    }

    jsonResponse(['error' => 'Unsupported action or HTTP method.'], 400);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    jsonResponse(['error' => 'Database error: ' . $e->getMessage()], 500);
}
