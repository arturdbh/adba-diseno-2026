<?php
declare(strict_types=1);
require_once __DIR__ . '/_auth_lib.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $stored = adba_read_auth();
    adba_json_response([
        'authenticated' => adba_is_admin_request(),
        'configured' => adba_is_configured(),
        'isCustomPassword' => $stored !== null,
        'updatedAt' => $stored['updatedAt'] ?? null,
        'storageScope' => (strpos(adba_data_dir(), dirname(__DIR__)) === 0) ? 'webroot_data' : 'outside_webroot',
    ]);
}

if ($method === 'POST') {
    // Global cap independent of the (possibly spoofed) client IP.
    $globalRate = adba_check_rate_limit('admin-login-global', 20, 60);
    if (!$globalRate['allowed']) {
        header('Retry-After: ' . $globalRate['retryAfter']);
        adba_json_response([
            'error' => 'Demasiados intentos fallidos. Espera ' . $globalRate['retryAfter'] . ' segundos.',
        ], 429);
    }
    $rate = adba_check_rate_limit('admin-login', 5, 60);
    if (!$rate['allowed']) {
        header('Retry-After: ' . $rate['retryAfter']);
        adba_json_response([
            'error' => 'Demasiados intentos fallidos. Espera ' . $rate['retryAfter'] . ' segundos.',
        ], 429);
    }

    if (!adba_is_configured()) {
        adba_json_response([
            'error' => 'Contraseña de administrador no configurada. Crea public_html/data/set-password.txt (mínimo 8 caracteres) en Hostinger y recarga.',
        ], 503);
    }

    $body = adba_read_json_body(4096);
    $password = is_string($body['password'] ?? null) ? $body['password'] : '';
    if (!adba_verify_password($password)) {
        adba_json_response(['error' => 'Contraseña incorrecta.'], 401);
    }

    $token = adba_create_token();
    if ($token === null) {
        adba_json_response(['error' => 'No fue posible firmar la sesión.'], 500);
    }
    adba_set_session_cookie($token);
    adba_json_response(['ok' => true, 'authenticated' => true]);
}

if ($method === 'PATCH') {
    if (!adba_is_admin_request()) {
        adba_json_response(['error' => 'No autorizado. Inicia sesión primero.'], 401);
    }
    $rate = adba_check_rate_limit('admin-pw-change', 5, 60);
    if (!$rate['allowed']) {
        header('Retry-After: ' . $rate['retryAfter']);
        adba_json_response(['error' => 'Demasiados intentos. Espera un minuto.'], 429);
    }

    $body = adba_read_json_body(4096);
    $current = is_string($body['currentPassword'] ?? null) ? $body['currentPassword'] : '';
    $next = is_string($body['newPassword'] ?? null) ? trim($body['newPassword']) : '';

    if (!adba_verify_password($current)) {
        adba_json_response(['error' => 'La contraseña actual es incorrecta.'], 400);
    }
    if (strlen($next) < 8 || strlen($next) > 128) {
        adba_json_response(['error' => 'La nueva contraseña debe tener al menos 8 caracteres.'], 400);
    }

    $newSecret = bin2hex(random_bytes(32));
    $record = [
        'hash' => password_hash($next, PASSWORD_DEFAULT),
        'sessionSecret' => $newSecret,
        'updatedAt' => gmdate('c'),
    ];
    $ok = @file_put_contents(adba_auth_file(), json_encode($record, JSON_PRETTY_PRINT), LOCK_EX) !== false;
    if (!$ok) {
        adba_json_response(['error' => 'No se pudo escribir data/admin-auth.json en el servidor.'], 500);
    }
    @chmod(adba_auth_file(), 0600);
    @file_put_contents(adba_secret_file(), $newSecret, LOCK_EX);
    @chmod(adba_secret_file(), 0600);

    $token = adba_create_token();
    if ($token !== null) {
        adba_set_session_cookie($token);
    }
    adba_json_response([
        'ok' => true,
        'persistedToDisk' => true,
        'message' => 'Contraseña actualizada y sesiones anteriores invalidadas.',
    ]);
}

if ($method === 'DELETE') {
    adba_clear_session_cookie();
    adba_json_response(['ok' => true, 'authenticated' => false]);
}

adba_json_response(['error' => 'Método no permitido.'], 405);
