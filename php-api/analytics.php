<?php
declare(strict_types=1);
require_once __DIR__ . '/_auth_lib.php';

/* ============================================================
   ADBA FIRST-PARTY TELEMETRY + REAL UNIQUE VISITORS (PHP 8)
   - Excludes admin sessions, excluded owner IPs (even incognito),
     and known bots/crawlers/previews.
   - Counts real unique visitors per day using a privacy-safe daily
     rotating hash (raw IPs are never stored in stats).
   - Tracks mobile vs desktop, traffic sources, top paths & CTAs.
   ============================================================ */

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$configFile = adba_data_dir() . DIRECTORY_SEPARATOR . 'analytics-config.json';
$statsFile = adba_data_dir() . DIRECTORY_SEPARATOR . 'analytics-stats.json';

function adba_get_client_ip_raw(): string {
    $candidates = [
        $_SERVER['HTTP_CF_CONNECTING_IP'] ?? '',
        $_SERVER['HTTP_X_REAL_IP'] ?? '',
        $_SERVER['HTTP_X_FORWARDED_FOR'] ?? '',
        $_SERVER['REMOTE_ADDR'] ?? '',
    ];
    foreach ($candidates as $raw) {
        if (!is_string($raw) || trim($raw) === '') continue;
        $first = trim(explode(',', $raw)[0]);
        if (filter_var($first, FILTER_VALIDATE_IP)) {
            return $first;
        }
    }
    return '';
}

function adba_ip_fingerprint(string $ip): string {
    if ($ip === '') return '';
    return hash('sha256', 'adba-excl-ip-v1|' . $ip);
}

function adba_is_bot_ua(string $ua): bool {
    $u = strtolower(trim($ua));
    if ($u === '') return true;
    return (bool) preg_match(
        '/(bot|crawl|spider|slurp|facebookexternalhit|facebot|whatsapp|telegrambot|twitterbot|linkedinbot|discordbot|bingpreview|lighthouse|pagespeed|headlesschrome|phantomjs|puppeteer|playwright|selenium|curl\/|wget\/|python-requests|python-urllib|go-http-client|axios\/|node-fetch|ahrefs|semrush|mj12bot|dotbot|bytespider|yandex|duckduckbot|applebot|gptbot|claudebot|anthropic|perplexity|uptimerobot|pingdom|statuscake|scanner)/i',
        $u
    );
}

function adba_default_analytics_config(): array {
    return [
        'enabled' => true,
        'ga4Id' => '',
        'metaPixelId' => '',
        'excludedIpHashes' => [],
        'updatedAt' => null,
    ];
}

function adba_default_analytics_stats(): array {
    return [
        'totals' => [
            'uniqueVisitors' => 0,
            'pageViews' => 0,
            'whatsappClicks' => 0,
            'socialClicks' => 0,
            'assistantOpens' => 0,
            'demoViews' => 0,
            'promoClicks' => 0,
        ],
        'byDevice' => [
            'mobile' => 0,
            'desktop' => 0,
        ],
        'bySource' => [
            'facebook' => 0,
            'instagram' => 0,
            'tiktok' => 0,
            'google' => 0,
            'direct' => 0,
            'other' => 0,
        ],
        'bySocial' => [
            'facebook' => 0,
            'instagram' => 0,
            'tiktok' => 0,
        ],
        'byPath' => [],
        'byDay' => [],
        'dailyHashes' => [],
        'recentEvents' => [],
        'updatedAt' => gmdate('c'),
    ];
}

function adba_read_analytics_config(string $file): array {
    $def = adba_default_analytics_config();
    if (!file_exists($file)) return $def;
    $raw = @file_get_contents($file);
    $dec = is_string($raw) ? json_decode($raw, true) : null;
    if (!is_array($dec)) return $def;
    $merged = array_merge($def, $dec);
    if (!is_array($merged['excludedIpHashes'] ?? null)) {
        $merged['excludedIpHashes'] = [];
    }
    return $merged;
}

function adba_read_analytics_stats(string $file): array {
    $def = adba_default_analytics_stats();
    if (!file_exists($file)) return $def;
    $raw = @file_get_contents($file);
    $dec = is_string($raw) ? json_decode($raw, true) : null;
    if (!is_array($dec)) return $def;
    $merged = array_merge($def, $dec);
    $merged['totals'] = array_merge($def['totals'], is_array($dec['totals'] ?? null) ? $dec['totals'] : []);
    $merged['byDevice'] = array_merge($def['byDevice'], is_array($dec['byDevice'] ?? null) ? $dec['byDevice'] : []);
    $merged['bySource'] = array_merge($def['bySource'], is_array($dec['bySource'] ?? null) ? $dec['bySource'] : []);
    $merged['bySocial'] = array_merge($def['bySocial'], is_array($dec['bySocial'] ?? null) ? $dec['bySocial'] : []);
    if (!is_array($merged['dailyHashes'] ?? null)) $merged['dailyHashes'] = [];
    return $merged;
}

function adba_public_config_view(array $cfg, bool $includeAdminMeta = false): array {
    $view = [
        'enabled' => (bool) ($cfg['enabled'] ?? true),
        'ga4Id' => (string) ($cfg['ga4Id'] ?? ''),
        'metaPixelId' => (string) ($cfg['metaPixelId'] ?? ''),
        'updatedAt' => $cfg['updatedAt'] ?? null,
    ];
    if ($includeAdminMeta) {
        $hashes = is_array($cfg['excludedIpHashes'] ?? null) ? $cfg['excludedIpHashes'] : [];
        $curFp = adba_ip_fingerprint(adba_get_client_ip_raw());
        $view['excludedIpCount'] = count($hashes);
        $view['currentIpExcluded'] = ($curFp !== '' && in_array($curFp, $hashes, true));
    }
    return $view;
}

function adba_public_stats_view(array $stats): array {
    unset($stats['dailyHashes']);
    return $stats;
}

function adba_sanitize_source(string $raw): string {
    $s = strtolower(trim($raw));
    if (in_array($s, ['facebook', 'instagram', 'tiktok', 'google', 'direct', 'other'], true)) {
        return $s;
    }
    if (strpos($s, 'fb') !== false || strpos($s, 'facebook') !== false) return 'facebook';
    if (strpos($s, 'ig') !== false || strpos($s, 'instagram') !== false) return 'instagram';
    if (strpos($s, 'tiktok') !== false) return 'tiktok';
    if (strpos($s, 'google') !== false) return 'google';
    return $s === '' ? 'direct' : 'other';
}

function adba_sanitize_path(string $raw): string {
    $p = trim($raw);
    if ($p === '') return '/';
    $p = preg_replace('/[^a-zA-Z0-9\/_\-.]/', '', $p) ?? '/';
    if ($p === '' || $p[0] !== '/') $p = '/' . ltrim($p, '/');
    return substr($p, 0, 80);
}

// ------------------------------------------------------------
// GET: public safe config (?mode=config) OR full admin stats
// ------------------------------------------------------------
if ($method === 'GET') {
    $cfg = adba_read_analytics_config($configFile);
    $mode = $_GET['mode'] ?? '';
    if ($mode === 'config') {
        adba_json_response([
            'ok' => true,
            'config' => adba_public_config_view($cfg, false),
        ]);
    }
    if (!adba_is_admin_request()) {
        adba_json_response(['error' => 'No autorizado. Inicia sesión en /admin.'], 401);
    }
    adba_json_response([
        'ok' => true,
        'config' => adba_public_config_view($cfg, true),
        'stats' => adba_public_stats_view(adba_read_analytics_stats($statsFile)),
    ]);
}

// ------------------------------------------------------------
// POST: public lightweight telemetry ingestion (bot & owner filtered)
// ------------------------------------------------------------
if ($method === 'POST') {
    $rl = adba_check_rate_limit('analytics_ingest', 90, 60);
    if (!$rl['allowed']) {
        adba_json_response(['ok' => false, 'error' => 'rate_limited'], 429);
    }

    // 1. Automatically ignore logged-in admin visits
    if (adba_is_admin_request()) {
        adba_json_response(['ok' => true, 'ignored' => 'admin_session']);
    }

    // 2. Automatically ignore bots, crawlers, and link previews
    $ua = (string) ($_SERVER['HTTP_USER_AGENT'] ?? '');
    if (adba_is_bot_ua($ua)) {
        adba_json_response(['ok' => true, 'ignored' => 'bot']);
    }

    $cfg = adba_read_analytics_config($configFile);
    if (($cfg['enabled'] ?? true) === false) {
        adba_json_response(['ok' => true, 'ignored' => 'disabled']);
    }

    // 3. Automatically ignore owner's excluded network/IP (even in incognito!)
    $clientIp = adba_get_client_ip_raw();
    $ipFp = adba_ip_fingerprint($clientIp);
    if ($ipFp !== '' && in_array($ipFp, $cfg['excludedIpHashes'] ?? [], true)) {
        adba_json_response(['ok' => true, 'ignored' => 'excluded_ip']);
    }

    $body = adba_read_json_body(4096);
    $type = is_string($body['type'] ?? null) ? trim($body['type']) : '';
    $allowedTypes = ['page_view', 'whatsapp_click', 'social_click', 'assistant_open', 'demo_view', 'promo_click'];
    if (!in_array($type, $allowedTypes, true)) {
        adba_json_response(['ok' => false, 'error' => 'invalid_event_type'], 400);
    }

    $path = adba_sanitize_path((string) ($body['path'] ?? '/'));
    $source = adba_sanitize_source((string) ($body['source'] ?? 'direct'));
    $label = substr(trim((string) ($body['label'] ?? '')), 0, 60);
    $deviceRaw = strtolower(trim((string) ($body['device'] ?? '')));
    $device = ($deviceRaw === 'mobile' || preg_match('/mobile|android|iphone|ipad/i', $ua)) ? 'mobile' : 'desktop';

    $day = gmdate('Y-m-d');
    $visitorDailyHash = substr(hash('sha256', $day . '|' . $clientIp . '|' . $ua), 0, 12);

    $fp = @fopen($statsFile, 'c+');
    if ($fp === false) {
        adba_json_response(['ok' => false, 'error' => 'storage_unavailable'], 500);
    }
    @flock($fp, LOCK_EX);
    $raw = stream_get_contents($fp);
    $dec = is_string($raw) && $raw !== '' ? json_decode($raw, true) : null;
    $def = adba_default_analytics_stats();
    $stats = is_array($dec) ? array_merge($def, $dec) : $def;
    $stats['totals'] = array_merge($def['totals'], is_array($stats['totals'] ?? null) ? $stats['totals'] : []);
    $stats['byDevice'] = array_merge($def['byDevice'], is_array($stats['byDevice'] ?? null) ? $stats['byDevice'] : []);
    $stats['bySource'] = array_merge($def['bySource'], is_array($stats['bySource'] ?? null) ? $stats['bySource'] : []);
    $stats['bySocial'] = array_merge($def['bySocial'], is_array($stats['bySocial'] ?? null) ? $stats['bySocial'] : []);
    if (!is_array($stats['byPath'])) $stats['byPath'] = [];
    if (!is_array($stats['byDay'])) $stats['byDay'] = [];
    if (!is_array($stats['dailyHashes'])) $stats['dailyHashes'] = [];
    if (!is_array($stats['recentEvents'])) $stats['recentEvents'] = [];

    if (!isset($stats['byDay'][$day]) || !is_array($stats['byDay'][$day])) {
        $stats['byDay'][$day] = ['views' => 0, 'uniques' => 0, 'whatsapp' => 0, 'social' => 0];
    }
    if (!isset($stats['byDay'][$day]['uniques'])) {
        $stats['byDay'][$day]['uniques'] = 0;
    }
    if (!isset($stats['dailyHashes'][$day]) || !is_array($stats['dailyHashes'][$day])) {
        $stats['dailyHashes'][$day] = [];
    }

    if ($type === 'page_view') {
        $stats['totals']['pageViews']++;
        $stats['byDevice'][$device] = ($stats['byDevice'][$device] ?? 0) + 1;
        $stats['bySource'][$source] = ($stats['bySource'][$source] ?? 0) + 1;
        $stats['byPath'][$path] = ($stats['byPath'][$path] ?? 0) + 1;
        $stats['byDay'][$day]['views']++;

        // Count unique real visitor once per day (privacy-safe rotating daily hash)
        if (!in_array($visitorDailyHash, $stats['dailyHashes'][$day], true)) {
            $stats['dailyHashes'][$day][] = $visitorDailyHash;
            $stats['totals']['uniqueVisitors']++;
            $stats['byDay'][$day]['uniques']++;
        }

        if (strpos($path, '/demos/') === 0) {
            $stats['totals']['demoViews']++;
        }
        if ($path === '/w' || $path === '/w/') {
            $stats['totals']['whatsappClicks']++;
            $stats['byDay'][$day]['whatsapp']++;
        }
    } elseif ($type === 'whatsapp_click') {
        $stats['totals']['whatsappClicks']++;
        $stats['byDay'][$day]['whatsapp']++;
    } elseif ($type === 'social_click') {
        $stats['totals']['socialClicks']++;
        $stats['byDay'][$day]['social']++;
        $net = strtolower($label);
        if (in_array($net, ['facebook', 'instagram', 'tiktok'], true)) {
            $stats['bySocial'][$net] = ($stats['bySocial'][$net] ?? 0) + 1;
        }
    } elseif ($type === 'assistant_open') {
        $stats['totals']['assistantOpens']++;
    } elseif ($type === 'demo_view') {
        $stats['totals']['demoViews']++;
    } elseif ($type === 'promo_click') {
        $stats['totals']['promoClicks']++;
    }

    // Keep top 40 paths, rolling last 30 days, and rolling 7 days of daily unique hashes
    if (count($stats['byPath']) > 40) {
        arsort($stats['byPath']);
        $stats['byPath'] = array_slice($stats['byPath'], 0, 40, true);
    }
    if (count($stats['byDay']) > 30) {
        ksort($stats['byDay']);
        $stats['byDay'] = array_slice($stats['byDay'], -30, 30, true);
    }
    if (count($stats['dailyHashes']) > 7) {
        ksort($stats['dailyHashes']);
        $stats['dailyHashes'] = array_slice($stats['dailyHashes'], -7, 7, true);
    }

    array_unshift($stats['recentEvents'], [
        'ts' => gmdate('c'),
        'type' => $type,
        'path' => $path,
        'source' => $source,
        'label' => $label,
    ]);
    $stats['recentEvents'] = array_slice($stats['recentEvents'], 0, 20);
    $stats['updatedAt'] = gmdate('c');

    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($stats, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    fflush($fp);
    @flock($fp, LOCK_UN);
    @fclose($fp);

    adba_json_response(['ok' => true]);
}

// ------------------------------------------------------------
// PUT / PATCH: admin config update, exclude current IP, or reset
// ------------------------------------------------------------
if ($method === 'PUT' || $method === 'PATCH') {
    if (!adba_is_admin_request()) {
        adba_json_response(['error' => 'No autorizado. Inicia sesión en /admin.'], 401);
    }

    $body = adba_read_json_body(16384);
    $cfg = adba_read_analytics_config($configFile);

    if (($body['action'] ?? '') === 'reset_stats') {
        $fresh = adba_default_analytics_stats();
        @file_put_contents($statsFile, json_encode($fresh, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
        adba_json_response([
            'ok' => true,
            'config' => adba_public_config_view($cfg, true),
            'stats' => adba_public_stats_view($fresh),
        ]);
    }

    if (($body['action'] ?? '') === 'exclude_my_ip') {
        $fp = adba_ip_fingerprint(adba_get_client_ip_raw());
        if ($fp !== '' && !in_array($fp, $cfg['excludedIpHashes'], true)) {
            $cfg['excludedIpHashes'][] = $fp;
            $cfg['excludedIpHashes'] = array_slice($cfg['excludedIpHashes'], -12);
        }
        $cfg['updatedAt'] = gmdate('c');
        $ok = @file_put_contents($configFile, json_encode($cfg, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX) !== false;
        if (!$ok) {
            adba_json_response(['error' => 'No se pudo guardar la exclusión de IP en el servidor.'], 500);
        }
        adba_json_response([
            'ok' => true,
            'config' => adba_public_config_view($cfg, true),
            'stats' => adba_public_stats_view(adba_read_analytics_stats($statsFile)),
        ]);
    }

    if (array_key_exists('enabled', $body)) {
        $cfg['enabled'] = (bool) $body['enabled'];
    }
    if (array_key_exists('ga4Id', $body)) {
        $ga4 = strtoupper(trim((string) $body['ga4Id']));
        if ($ga4 !== '' && !preg_match('/^G-[A-Z0-9]{6,16}$/', $ga4)) {
            adba_json_response(['error' => 'ID de Google Analytics 4 inválido (formato esperado: G-XXXXXXXXXX).'], 400);
        }
        $cfg['ga4Id'] = $ga4;
    }
    if (array_key_exists('metaPixelId', $body)) {
        $px = trim((string) $body['metaPixelId']);
        if ($px !== '' && !preg_match('/^\d{8,20}$/', $px)) {
            adba_json_response(['error' => 'Meta Pixel ID inválido (solo números, 8 a 20 dígitos).'], 400);
        }
        $cfg['metaPixelId'] = $px;
    }
    $cfg['updatedAt'] = gmdate('c');

    $ok = @file_put_contents($configFile, json_encode($cfg, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX) !== false;
    if (!$ok) {
        adba_json_response(['error' => 'No se pudo guardar analytics-config.json.'], 500);
    }

    adba_json_response([
        'ok' => true,
        'config' => adba_public_config_view($cfg, true),
        'stats' => adba_public_stats_view(adba_read_analytics_stats($statsFile)),
    ]);
}

adba_json_response(['error' => 'Método no permitido.'], 405);
