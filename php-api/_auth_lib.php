<?php
declare(strict_types=1);

/* ============================================================
   ADBA ADMIN AUTH LIBRARY (HOSTINGER SHARED HOSTING PHP 8)
   - ZERO contraseña por defecto en el código fuente (fail-closed).
   - Secreto HMAC aleatorio independiente en data/session-secret.key
     (nunca derivado de la contraseña).
   - Rate limit persistente por IP en disco (data/rl-*.json).
   - Soporta bootstrap seguro de un solo uso vía data/set-password.txt
     (se encripta en data/admin-auth.json y se borra automáticamente).
   ============================================================ */

const ADBA_COOKIE_NAME = 'adba_admin_session';
const ADBA_SESSION_TTL = 60 * 60 * 24 * 7; // 7 días

function adba_legacy_data_dir(): string {
    return dirname(__DIR__) . DIRECTORY_SEPARATOR . 'data';
}

/**
 * Persistent data directory stored ONE LEVEL ABOVE public_html
 * (e.g. /home/u.../domains/adbadiseno.com/adba-private-data) so Hostinger
 * Git auto-deploys NEVER wipe admin-auth.json, sessions, prices, texts,
 * world-state, or analytics — and files remain completely outside web root.
 * Automatically migrates existing files from public_html/data if present,
 * and falls back to public_html/data only if parent directory is not writable.
 */
function adba_data_dir(): string {
    static $resolved = null;
    if (is_string($resolved)) {
        return $resolved;
    }

    $webRoot = dirname(__DIR__);
    $legacyDir = $webRoot . DIRECTORY_SEPARATOR . 'data';

    // Probe writable directories strictly OUTSIDE public_html (Hostinger account home & domain parent)
    $candidates = [];
    $envDir = getenv('ADBA_DATA_DIR');
    if (is_string($envDir) && trim($envDir) !== '') {
        $candidates[] = rtrim(trim($envDir), "/\\");
    }
    $domainParent = dirname($webRoot);
    if ($domainParent !== $webRoot) {
        $candidates[] = $domainParent . DIRECTORY_SEPARATOR . 'adba-private-data';
    }
    $accountHome = dirname($webRoot, 3);
    if ($accountHome !== $webRoot && $accountHome !== $domainParent && $accountHome !== DIRECTORY_SEPARATOR) {
        $candidates[] = $accountHome . DIRECTORY_SEPARATOR . 'adba-private-data';
    }
    $serverHome = getenv('HOME') ?: ($_SERVER['HOME'] ?? '');
    if (is_string($serverHome) && trim($serverHome) !== '') {
        $candidates[] = rtrim(trim($serverHome), "/\\") . DIRECTORY_SEPARATOR . 'adba-private-data';
    }

    $persistentDir = '';
    $usePersistent = false;
    foreach (array_unique($candidates) as $cand) {
        if ($cand === '' || strpos($cand, $webRoot) === 0) {
            continue;
        }
        if (@is_dir($cand) && @is_writable($cand)) {
            $persistentDir = $cand;
            $usePersistent = true;
            break;
        }
        $candParent = dirname($cand);
        if (@is_dir($candParent) && @is_writable($candParent)) {
            if ((@mkdir($cand, 0750, true) || @is_dir($cand)) && @is_writable($cand)) {
                $persistentDir = $cand;
                $usePersistent = true;
                break;
            }
        }
    }

    if ($usePersistent) {
        // One-time migration from legacy public_html/data into ../adba-private-data
        if (is_dir($legacyDir)) {
            foreach (['admin-auth.json', 'session-secret.key', 'adba-prices.json', 'site-content.json', 'world-state.json', 'assistant-config.json', 'analytics-config.json', 'analytics-stats.json'] as $fname) {
                $src = $legacyDir . DIRECTORY_SEPARATOR . $fname;
                $dst = $persistentDir . DIRECTORY_SEPARATOR . $fname;
                if (file_exists($src) && !file_exists($dst)) {
                    @copy($src, $dst);
                    @chmod($dst, 0600);
                }
            }
        }
        $resolved = $persistentDir;
        return $resolved;
    }

    if (!is_dir($legacyDir)) {
        @mkdir($legacyDir, 0750, true);
    }
    $ht = $legacyDir . DIRECTORY_SEPARATOR . '.htaccess';
    $htContent = "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Order deny,allow\n  Deny from all\n</IfModule>\n";
    if (!file_exists($ht) || @file_get_contents($ht) !== $htContent) {
        @file_put_contents($ht, $htContent);
    }
    $resolved = $legacyDir;
    return $resolved;
}

function adba_auth_file(): string {
    return adba_data_dir() . DIRECTORY_SEPARATOR . 'admin-auth.json';
}

function adba_secret_file(): string {
    return adba_data_dir() . DIRECTORY_SEPARATOR . 'session-secret.key';
}

/**
 * One-time secure file bootstrap for Hostinger Shared Hosting:
 * Checks BOTH ../adba-private-data/set-password.txt AND public_html/data/set-password.txt.
 * Hashes the password with password_hash(), rotates the session secret, persists into
 * adba_auth_file() (outside public_html), and immediately deletes set-password.txt.
 */
function adba_consume_bootstrap_file(): void {
    $candidates = array_unique([
        adba_data_dir() . DIRECTORY_SEPARATOR . 'set-password.txt',
        adba_legacy_data_dir() . DIRECTORY_SEPARATOR . 'set-password.txt',
    ]);
    $bootstrap = null;
    foreach ($candidates as $path) {
        if (file_exists($path)) {
            $bootstrap = $path;
            break;
        }
    }
    if ($bootstrap === null) {
        return;
    }
    $raw = @file_get_contents($bootstrap);
    @unlink($bootstrap);
    if (!is_string($raw)) {
        return;
    }
    $pw = trim($raw);
    if (strlen($pw) < 8 || strlen($pw) > 128) {
        return;
    }
    $record = [
        'hash' => password_hash($pw, PASSWORD_DEFAULT),
        'sessionSecret' => bin2hex(random_bytes(32)),
        'updatedAt' => gmdate('c'),
    ];
    @file_put_contents(adba_auth_file(), json_encode($record, JSON_PRETTY_PRINT), LOCK_EX);
    @chmod(adba_auth_file(), 0600);
    @file_put_contents(adba_secret_file(), $record['sessionSecret'], LOCK_EX);
    @chmod(adba_secret_file(), 0600);
}

function adba_read_auth(): ?array {
    adba_consume_bootstrap_file();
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

function adba_env_admin_password(): ?string {
    $env = getenv('ADBA_ADMIN_PASSWORD');
    if (is_string($env)) {
        $trimmed = trim($env);
        if (strlen($trimmed) >= 8) {
            return $trimmed;
        }
    }
    return null;
}

function adba_is_configured(): bool {
    return adba_read_auth() !== null || adba_env_admin_password() !== null;
}

/**
 * Independent cryptographic HMAC secret (NEVER derived from password or hardcoded).
 */
function adba_signing_secret(): ?string {
    $stored = adba_read_auth();
    if ($stored && !empty($stored['sessionSecret'])) {
        return 'adba-php-hmac-v3:' . $stored['sessionSecret'];
    }
    $envSecret = getenv('ADBA_SESSION_SECRET');
    if (is_string($envSecret) && strlen(trim($envSecret)) >= 16) {
        return 'adba-php-hmac-v3:' . trim($envSecret);
    }
    $secFile = adba_secret_file();
    if (file_exists($secFile)) {
        $raw = trim((string)@file_get_contents($secFile));
        if (strlen($raw) >= 32) {
            return 'adba-php-hmac-v3:' . $raw;
        }
    }
    $generated = bin2hex(random_bytes(32));
    if (@file_put_contents($secFile, $generated, LOCK_EX) !== false) {
        @chmod($secFile, 0600);
        return 'adba-php-hmac-v3:' . $generated;
    }
    return null;
}

function adba_verify_password(string $candidate): bool {
    if ($candidate === '' || strlen($candidate) > 128) {
        return false;
    }
    $stored = adba_read_auth();
    if ($stored) {
        return password_verify($candidate, (string)$stored['hash']);
    }
    $envPw = adba_env_admin_password();
    if ($envPw !== null) {
        return hash_equals($envPw, $candidate);
    }
    // Fail closed: never allow a hardcoded default password
    return false;
}

function adba_create_token(): ?string {
    $secret = adba_signing_secret();
    if ($secret === null) {
        return null;
    }
    $exp = time() + ADBA_SESSION_TTL;
    $nonce = bin2hex(random_bytes(16));
    $payload = $exp . '.' . $nonce;
    $sig = hash_hmac('sha256', $payload, $secret);
    return $payload . '.' . $sig;
}

function adba_verify_token(?string $token): bool {
    if (!$token) {
        return false;
    }
    $secret = adba_signing_secret();
    if ($secret === null) {
        return false;
    }
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        return false;
    }
    [$expStr, $nonce, $sig] = $parts;
    $exp = (int)$expStr;
    if ($exp < time() || strlen($nonce) < 16) {
        return false;
    }
    $expected = hash_hmac('sha256', $expStr . '.' . $nonce, $secret);
    return hash_equals($expected, $sig);
}

/**
 * Accepts ONLY a valid signed session token (cookie or Bearer session token).
 * Never accepts cleartext password in Authorization header.
 */
function adba_is_admin_request(): bool {
    $cookie = $_COOKIE[ADBA_COOKIE_NAME] ?? null;
    if (adba_verify_token(is_string($cookie) ? $cookie : null)) {
        return true;
    }
    $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (str_starts_with($authHeader, 'Bearer ')) {
        $bearer = trim(substr($authHeader, 7));
        if (adba_verify_token($bearer)) {
            return true;
        }
    }
    return false;
}

function adba_client_ip(): string {
    // Default: only the transport-level IP (not spoofable via headers).
    // Behind a trusted CDN/proxy, set ADBA_TRUST_PROXY=1 to honor XFF.
    if (getenv('ADBA_TRUST_PROXY') === '1') {
        $fwd = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? '';
        if (is_string($fwd) && $fwd !== '') {
            $ip = trim(explode(',', $fwd)[0]);
            if ($ip !== '') return $ip;
        }
        $real = $_SERVER['HTTP_X_REAL_IP'] ?? '';
        if (is_string($real) && trim($real) !== '') {
            return trim($real);
        }
    }
    $remote = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    return is_string($remote) && $remote !== '' ? $remote : 'unknown';
}

/**
 * Remove stale rate-limit files so spoofed/many-IP traffic cannot grow /data forever.
 */
function adba_prune_rate_limit_files(string $dir): void {
    $files = @glob($dir . DIRECTORY_SEPARATOR . 'rl-*.json');
    if (!is_array($files)) {
        return;
    }
    $now = time();
    $kept = [];
    foreach ($files as $file) {
        $mtime = @filemtime($file);
        if ($mtime !== false && ($now - $mtime) > 86400) {
            @unlink($file);
            continue;
        }
        $kept[] = [$file, $mtime ?: 0];
    }
    if (count($kept) > 500) {
        usort($kept, static fn(array $a, array $b): int => $a[1] <=> $b[1]);
        $excess = count($kept) - 500;
        for ($i = 0; $i < $excess; $i++) {
            @unlink($kept[$i][0]);
        }
    }
}

/**
 * File-backed IP rate limiter (survives across PHP worker processes).
 */
function adba_check_rate_limit(string $scope, int $maxRequests, int $windowSeconds): array {
    $key = hash('sha256', $scope . '|' . adba_client_ip());
    $file = adba_data_dir() . DIRECTORY_SEPARATOR . 'rl-' . substr($key, 0, 24) . '.json';
    $now = time();

    $fp = @fopen($file, 'c+');
    if (!$fp) {
        return ['allowed' => true, 'retryAfter' => 0];
    }
    @flock($fp, LOCK_EX);
    $raw = stream_get_contents($fp);
    $data = is_string($raw) && $raw !== '' ? json_decode($raw, true) : null;
    $timestamps = is_array($data['hits'] ?? null) ? $data['hits'] : [];
    $cutoff = $now - $windowSeconds;
    $timestamps = array_values(array_filter($timestamps, fn($t) => is_int($t) && $t > $cutoff));

    if (count($timestamps) >= $maxRequests) {
        $oldest = $timestamps[0] ?? $now;
        $retryAfter = max(1, ($oldest + $windowSeconds) - $now);
        @flock($fp, LOCK_UN);
        @fclose($fp);
        return ['allowed' => false, 'retryAfter' => $retryAfter];
    }

    $timestamps[] = $now;
    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode(['hits' => $timestamps]));
    fflush($fp);
    @flock($fp, LOCK_UN);
    @fclose($fp);
    if (mt_rand(1, 25) === 1) {
        adba_prune_rate_limit_files(dirname($file));
    }
    return ['allowed' => true, 'retryAfter' => 0];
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

function adba_read_json_body(int $maxBytes = 51200): array {
    $raw = file_get_contents('php://input');
    if ($raw === false || strlen($raw) > $maxBytes) {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}
