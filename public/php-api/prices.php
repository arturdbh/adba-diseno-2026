<?php
declare(strict_types=1);
require_once __DIR__ . '/_auth_lib.php';

$pricesFile = adba_data_dir() . DIRECTORY_SEPARATOR . 'adba-prices.json';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    if (file_exists($pricesFile)) {
        $raw = @file_get_contents($pricesFile);
        $decoded = is_string($raw) ? json_decode($raw, true) : null;
        if (is_array($decoded) && isset($decoded['items']) && is_array($decoded['items'])) {
            adba_json_response([
                'items' => $decoded['items'],
                'updatedAt' => $decoded['updatedAt'] ?? null,
                'source' => 'hostinger_file',
            ]);
        }
    }
    adba_json_response(['items' => [], 'source' => 'default_client']);
}

if ($method === 'POST') {
    if (!adba_is_admin_request()) {
        adba_json_response(['error' => 'No autorizado. Inicia sesión en /admin para editar precios.'], 401);
    }
    $body = adba_read_json_body();
    $items = $body['items'] ?? null;
    if (!is_array($items) || count($items) > 500) {
        adba_json_response(['error' => 'Lista de precios inválida.'], 400);
    }

    $clean = [];
    foreach ($items as $idx => $item) {
        if (!is_array($item)) {
            continue;
        }
        $name = trim((string)($item['name'] ?? ''));
        $price = trim((string)($item['price'] ?? ''));
        if ($name === '' || $price === '') {
            continue;
        }
        $clean[] = [
            'id' => (string)($item['id'] ?? ('item-' . $idx)),
            'category' => (string)($item['category'] ?? 'General'),
            'name' => $name,
            'price' => $price,
            'unit' => (string)($item['unit'] ?? ''),
            'notes' => (string)($item['notes'] ?? ''),
        ];
    }

    $payload = [
        'updatedAt' => gmdate('c'),
        'items' => $clean,
    ];
    $ok = @file_put_contents($pricesFile, json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)) !== false;
    if (!$ok) {
        adba_json_response(['error' => 'No se pudo guardar la lista de precios en disco.'], 500);
    }
    adba_json_response([
        'ok' => true,
        'count' => count($clean),
        'items' => $clean,
        'updatedAt' => $payload['updatedAt'],
    ]);
}

adba_json_response(['error' => 'Método no permitido.'], 405);
