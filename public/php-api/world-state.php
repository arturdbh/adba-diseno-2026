<?php
declare(strict_types=1);
require_once __DIR__ . '/_auth_lib.php';

$worldFile = adba_data_dir() . DIRECTORY_SEPARATOR . 'world-state.json';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

function adba_default_world_state(): array {
    return [
        'id' => 1,
        'worldMode' => 'NORMAL',
        'activeTheme' => 'creator',
        'activeStory' => 'cafeteria',
        'spotlightHero' => 'dtf_uv',
        'season' => 'normal',
        'featuredProjectId' => 'proj-nocturne-cafe',
        'monthlyOffer' => [
            'id' => 'offer-ene-2027',
            'title' => 'Arranque 2027 · Paquetes Web desde $3,500 + IVA e Impresión 24–48 h',
            'subtitle' => 'Col. Obrera, CDMX · Envíos a todo México · WhatsApp 55 8393 8608',
            'type' => 'banner',
            'position' => 'top',
            'accent' => 'spectrum',
            'active' => true,
            'priority' => 100,
            'minInterestScore' => 0,
            'ctaText' => 'Cotizar ahora',
            'ctaTarget' => '#servicios-directos',
            'startsAt' => '2026-12-25T00:00:00Z',
            'endsAt' => '2027-01-31T23:59:59Z',
        ],
        'dreamEventActive' => false,
        'maintenanceMode' => false,
        'updatedAt' => gmdate('c'),
    ];
}

function adba_read_world_state(string $file): array {
    $def = adba_default_world_state();
    if (!file_exists($file)) {
        return $def;
    }
    $raw = @file_get_contents($file);
    $decoded = is_string($raw) ? json_decode($raw, true) : null;
    if (!is_array($decoded)) {
        return $def;
    }
    $merged = array_merge($def, $decoded);
    if (isset($decoded['monthlyOffer']) && is_array($decoded['monthlyOffer'])) {
        $merged['monthlyOffer'] = array_merge($def['monthlyOffer'], $decoded['monthlyOffer']);
    }
    return $merged;
}

if ($method === 'GET') {
    adba_json_response([
        'ok' => true,
        'worldState' => adba_read_world_state($worldFile),
    ]);
}

if ($method === 'PATCH' || $method === 'POST') {
    if (!adba_is_admin_request()) {
        adba_json_response(['error' => 'No autorizado. Inicia sesión en /admin.'], 401);
    }
    $body = adba_read_json_body();
    $current = adba_read_world_state($worldFile);

    // Support both flat patch fields and nested { monthlyOffer: { ... } }
    foreach (['worldMode', 'activeTheme', 'activeStory', 'spotlightHero', 'season', 'featuredProjectId', 'dreamEventActive', 'maintenanceMode'] as $k) {
        if (array_key_exists($k, $body)) {
            $current[$k] = $body[$k];
        }
    }
    if (isset($body['monthlyOffer']) && is_array($body['monthlyOffer'])) {
        $current['monthlyOffer'] = array_merge($current['monthlyOffer'], $body['monthlyOffer']);
    }
    $current['updatedAt'] = gmdate('c');

    $ok = @file_put_contents($worldFile, json_encode($current, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)) !== false;
    if (!$ok) {
        adba_json_response(['error' => 'No se pudo guardar data/world-state.json en el servidor.'], 500);
    }

    adba_json_response([
        'ok' => true,
        'worldState' => $current,
    ]);
}

adba_json_response(['error' => 'Método no permitido.'], 405);
