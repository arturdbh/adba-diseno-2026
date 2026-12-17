<?php
declare(strict_types=1);

/* ============================================================
   ADBA ADMIN AUTH LIBRARY (HOSTINGER SHARED HOSTING PHP 8)
   - Contraseña inicial: Adba2026
   - Cambio de contraseña persistente con password_hash() en /data/admin-auth.json
   - Cookie HttpOnly firmada con HMAC-SHA256
   ============================================================ */

const ADBA_COOKIE_NAME = 'adba_admin_session';
const ADBA_DEFAULT_PASSWORD = 'Adba2026';
const ADBA_SESSION_TTL = 60 * 60 * 24 * 7; // 7 días

function adba_data_dir(): string {
    $dir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'data';
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    $ht = $dir . DIRECTORY_SEPARATOR . '.htaccess';
    if (!file_exists($ht)) {
        @file_put_contents($ht, "Require all denied\nDeny from all\n");
    }
    return $dir;
}

function adba_auth_file(): string {
    return adba_data_dir() . DIRECTORY_SEPARATOR . 'admin-auth.json';
}

function adba_read_auth(): ?array {
    $file = adba_auth_file();
    if (!file_exists($file)) {
        return null;
    }
    $raw = @file_get_contents($file);
    if ($raw === false) {
        return null;
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded) || empty($decoded['hash']) || empty($decoded['sessionSecret'])) {
        return null;
    }
    return $decoded;
}

function adba_signing_secret(): string {
    $stored = adba_read_auth();
    if ($stored && !empty($stored['sessionSecret'])) {
        return 'adba-php-hmac-v2:' . $stored['sessionSecret'];
    }
    return 'adba-php-hmac-v1:' . ADBA_DEFAULT_PASSWORD;
}

function adba_verify_password(string $candidate): bool {
    if ($candidate === '') {
        return false;
    }
    $stored = adba_read_auth();
    if ($stored) {
        return password_verify($candidate, (string)$stored['hash']);
    }
    return hash_equals(ADBA_DEFAULT_PASSWORD, $candidate);
}

function adba_create_token(): string {
    $exp = time() + ADBA_SESSION_TTL;
    $nonce = bin2hex(random_bytes(12));
    $payload = $exp . '.' . $nonce;
    $sig = hash_hmac('sha256', $payload, adba_signing_secret());
    return $payload . '.' . $sig;
}

function adba_verify_token(?string $token): bool {
    if (!$token) {
        return false;
    }
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        return false;
    }
    [$expStr, $nonce, $sig] = $parts;
    $exp = (int)$expStr;
    if ($exp < time()) {
        return false;
    }
    $expected = hash_hmac('sha256', $expStr . '.' . $nonce, adba_signing_secret());
    return hash_equals($expected, $sig);
}

function adba_is_admin_request(): bool {
    $cookie = $_COOKIE[ADBA_COOKIE_NAME] ?? null;
    if (adba_verify_token(is_string($cookie) ? $cookie : null)) {
        return true;
    }
    $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (str_starts_with($authHeader, 'Bearer ')) {
        $bearer = trim(substr($authHeader, 7));
        if (adba_verify_password($bearer)) {
            return true;
        }
    }
    return false;
}

function adba_set_session_cookie(string $token): void {
    $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    setcookie(ADBA_COOKIE_NAME, $token, [
        'expires' => time() + ADBA_SESSION_TTL,
        'path' => '/',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
}

function adba_clear_session_cookie(): void {
    setcookie(ADBA_COOKIE_NAME, '', [
        'expires' => time() - 3600,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
}

function adba_json_response(array $data, int $status = 200): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function adba_read_json_body(): array {
    $raw = file_get_contents('php://input');
    if ($raw === false || strlen($raw) > 51200) {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}
