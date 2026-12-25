<?php
declare(strict_types=1);
require_once __DIR__ . '/_auth_lib.php';

/* ============================================================
   ADBA FIRST-PARTY TELEMETRY + GA4 / META PIXEL CONFIG (PHP 8)
   - Cookie-free, privacy-safe (no IPs or PII stored).
   - Stores aggregated metrics in data/analytics-stats.json (403 protected).
   - Stores GA4 Measurement ID & Meta Pixel ID in data/analytics-config.json.
   ============================================================ */

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$configFile = adba_data_dir() . DIRECTORY_SEPARATOR . 'analytics-config.json';
$statsFile = adba_data_dir() . DIRECTORY_SEPARATOR . 'analytics-stats.json';

function adba_default_analytics_config(): array {
    return [
        'enabled' => true,
        'ga4Id' => '',
        'metaPixelId' => '',
        'updatedAt' => null,
    ];
}

function adba_default_analytics_stats(): array {
    return [
        'totals' => [
            'pageViews' => 0,
            'whatsappClicks' => 0,
            'socialClicks' => 0,
            'assistantOpens' => 0,
            'demoViews' => 0,
            'promoClicks' => 0,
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
        'recentEvents' => [],
        'updatedAt' => gmdate('c'),
    ];
}

function adba_read_analytics_config(string $file): array {
    $def = adba_default_analytics_config();
    if (!file_exists($file)) return $def;
    $raw = @file_get_contents($file);
    $dec = is_string($raw) ? json_decode($raw, true) : null;
    return is_array($dec) ? array_merge($def, $dec) : $def;
}

function adba_read_analytics_stats(string $file): array {
    $def = adba_default_analytics_stats();
    if (!file_exists($file)) return $def;
    $raw = @file_get_contents($file);
    $dec = is_string($raw) ? json_decode($raw, true) : null;
    if (!is_array($dec)) return $def;
    $merged = array_merge($def, $dec);
    $merged['totals'] = array_merge($def['totals'], is_array($dec['totals'] ?? null) ? $dec['totals'] : []);
    $merged['bySource'] = array_merge($def['bySource'], is_array($dec['bySource'] ?? null) ? $dec['bySource'] : []);
    $merged['bySocial'] = array_merge($def['bySocial'], is_array($dec['bySocial'] ?? null) ? $dec['bySocial'] : []);
    return $merged;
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
            'config' => $cfg,
        ]);
    }
    if (!adba_is_admin_request()) {
        adba_json_response(['error' => 'No autorizado. Inicia sesión en /admin.'], 401);
    }
    adba_json_response([
        'ok' => true,
        'config' => $cfg,
        'stats' => adba_read_analytics_stats($statsFile),
    ]);
}

// ------------------------------------------------------------
// POST: public lightweight telemetry ingestion (rate-limited)
// ------------------------------------------------------------
if ($method === 'POST') {
    $rl = adba_check_rate_limit('analytics_ingest', 90, 60);
    if (!$rl['allowed']) {
        adba_json_response(['ok' => false, 'error' => 'rate_limited'], 429);
    }

    $body = adba_read_json_body(4096);
    $type = is_string($body['type'] ?? null) ? trim($body['type']) : '';
    $allowedTypes = ['page_view', 'whatsapp_click', 'social_click', 'assistant_open', 'demo_view', 'promo_click'];
    if (!in_array($type, $allowedTypes, true)) {
        adba_json_response(['ok' => false, 'error' => 'invalid_event_type'], 400);
    }

    $cfg = adba_read_analytics_config($configFile);
    if (empty($cfg['enabled'])) {
        adba_json_response(['ok' => true, 'skipped' => true]);
    }

    $path = adba_sanitize_path(is_string($body['path'] ?? null) ? $body['path'] : '/');
    $source = adba_sanitize_source(is_string($body['source'] ?? null) ? $body['source'] : 'direct');
    $label = is_string($body['label'] ?? null) ? substr(trim($body['label']), 0, 80) : '';

    // Ignore /admin visits in public metrics
    if (strpos($path, '/admin') === 0) {
        adba_json_response(['ok' => true, 'ignored' => true]);
    }

    // Use CDMX local date (UTC-6)
    $day = gmdate('Y-m-d', time() - 6 * 3600);

    $fp = @fopen($statsFile, 'c+');
    if (!$fp) {
        adba_json_response(['ok' => false, 'error' => 'storage_unavailable'], 500);
    }
    @flock($fp, LOCK_EX);
    $raw = stream_get_contents($fp);
    $dec = (is_string($raw) && $raw !== '') ? json_decode($raw, true) : null;
    $def = adba_default_analytics_stats();
    $stats = is_array($dec) ? array_merge($def, $dec) : $def;
    $stats['totals'] = array_merge($def['totals'], is_array($stats['totals'] ?? null) ? $stats['totals'] : []);
    $stats['bySource'] = array_merge($def['bySource'], is_array($stats['bySource'] ?? null) ? $stats['bySource'] : []);
    $stats['bySocial'] = array_merge($def['bySocial'], is_array($stats['bySocial'] ?? null) ? $stats['bySocial'] : []);
    if (!is_array($stats['byPath'])) $stats['byPath'] = [];
    if (!is_array($stats['byDay'])) $stats['byDay'] = [];
    if (!is_array($stats['recentEvents'])) $stats['recentEvents'] = [];

    if (!isset($stats['byDay'][$day]) || !is_array($stats['byDay'][$day])) {
        $stats['byDay'][$day] = ['views' => 0, 'whatsapp' => 0, 'social' => 0];
    }

    if ($type === 'page_view') {
        $stats['totals']['pageViews']++;
        $stats['bySource'][$source] = ($stats['bySource'][$source] ?? 0) + 1;
        $stats['byPath'][$path] = ($stats['byPath'][$path] ?? 0) + 1;
        $stats['byDay'][$day]['views']++;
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

    // Keep top 40 paths and rolling last 30 days
    if (count($stats['byPath']) > 40) {
        arsort($stats['byPath']);
        $stats['byPath'] = array_slice($stats['byPath'], 0, 40, true);
    }
    if (count($stats['byDay']) > 30) {
        ksort($stats['byDay']);
        $stats['byDay'] = array_slice($stats['byDay'], -30, 30, true);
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
// PUT / PATCH: admin config update (GA4 / Meta Pixel) or reset
// ------------------------------------------------------------
if ($method === 'PUT' || $method === 'PATCH') {
    if (!adba_is_admin_request()) {
        adba_json_response(['error' => 'No autorizado. Inicia sesión en /admin.'], 401);
    }

    $body = adba_read_json_body(16384);
    if (($body['action'] ?? '') === 'reset_stats') {
        $fresh = adba_default_analytics_stats();
        @file_put_contents($statsFile, json_encode($fresh, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
        adba_json_response(['ok' => true, 'stats' => $fresh]);
    }

    $cfg = adba_read_analytics_config($configFile);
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
        adba_json_response(['error' => 'No se pudo guardar data/analytics-config.json.'], 500);
    }

    adba_json_response([
        'ok' => true,
        'config' => $cfg,
        'stats' => adba_read_analytics_stats($statsFile),
    ]);
}

adba_json_response(['error' => 'Método no permitido.'], 405);
