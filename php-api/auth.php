<?php
declare(strict_types=1);
require_once __DIR__ . '/_auth_lib.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $stored = adba_read_auth();
    adba_json_response([
        'authenticated' => adba_is_admin_request(),
        'configured' => true,
        'isCustomPassword' => $stored !== null,
        'updatedAt' => $stored['updatedAt'] ?? null,
    ]);
}

if ($method === 'POST') {
    $body = adba_read_json_body();
    $password = is_string($body['password'] ?? null) ? $body['password'] : '';
    if (!adba_verify_password($password)) {
        adba_json_response(['error' => 'Contraseña incorrecta.'], 401);
    }
    $token = adba_create_token();
    adba_set_session_cookie($token);
    adba_json_response(['ok' => true, 'authenticated' => true]);
}

if ($method === 'PATCH') {
    if (!adba_is_admin_request()) {
        adba_json_response(['error' => 'No autorizado. Inicia sesión primero.'], 401);
    }
    $body = adba_read_json_body();
    $current = is_string($body['currentPassword'] ?? null) ? $body['currentPassword'] : '';
    $next = is_string($body['newPassword'] ?? null) ? trim($body['newPassword']) : '';

    if (!adba_verify_password($current)) {
        adba_json_response(['error' => 'La contraseña actual es incorrecta.'], 400);
    }
    if (strlen($next) < 6 || strlen($next) > 128) {
        adba_json_response(['error' => 'La nueva contraseña debe tener entre 6 y 128 caracteres.'], 400);
    }

    $record = [
        'hash' => password_hash($next, PASSWORD_DEFAULT),
        'sessionSecret' => bin2hex(random_bytes(32)),
        'updatedAt' => gmdate('c'),
    ];
    $ok = @file_put_contents(adba_auth_file(), json_encode($record, JSON_PRETTY_PRINT)) !== false;
    if (!$ok) {
        adba_json_response(['error' => 'No se pudo escribir data/admin-auth.json en el servidor.'], 500);
    }
    $token = adba_create_token();
    adba_set_session_cookie($token);
    adba_json_response([
        'ok' => true,
        'persistedToDisk' => true,
        'message' => 'Contraseña actualizada y guardada correctamente.',
    ]);
}

if ($method === 'DELETE') {
    adba_clear_session_cookie();
    adba_json_response(['ok' => true, 'authenticated' => false]);
}

adba_json_response(['error' => 'Método no permitido.'], 405);
