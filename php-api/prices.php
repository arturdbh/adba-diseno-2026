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
                'ok' => true,
                'items' => $decoded['items'],
                'updatedAt' => $decoded['updatedAt'] ?? null,
                'source' => 'hostinger_file',
            ]);
        }
    }
    adba_json_response(['ok' => true, 'items' => [], 'source' => 'default_client']);
}

if ($method === 'POST' || $method === 'PUT') {
    if (!adba_is_admin_request()) {
        adba_json_response(['error' => 'No autorizado. Inicia sesión en /admin para editar precios.'], 401);
    }
    $body = adba_read_json_body();
    $items = $body['items'] ?? null;
    if (!is_array($items) || count($items) > 500) {
        adba_json_response(['error' => 'Lista de precios inválida. Envía el arreglo items.'], 400);
    }

    $clean = [];
    foreach ($items as $idx => $item) {
        if (!is_array($item)) {
            continue;
        }
        $name = trim((string)($item['name'] ?? ''));
        $priceText = trim((string)($item['priceText'] ?? ($item['price'] ?? '')));
        if ($name === '' || $priceText === '') {
            continue;
        }
        $entry = [
            'id' => trim((string)($item['id'] ?? '')) ?: ('item-' . $idx . '-' . time()),
            'category' => trim((string)($item['category'] ?? 'General')) ?: 'General',
            'name' => $name,
            'priceText' => $priceText,
            'notes' => trim((string)($item['notes'] ?? '')),
        ];
        if (isset($item['numericPrice']) && is_numeric($item['numericPrice'])) {
            $entry['numericPrice'] = (float)$item['numericPrice'];
        }
        $clean[] = $entry;
    }

    $payload = [
        'updatedAt' => gmdate('c'),
        'items' => $clean,
    ];
    $ok = @file_put_contents($pricesFile, json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)) !== false;
    if (!$ok) {
        adba_json_response(['error' => 'No se pudo escribir data/adba-prices.json en el servidor.'], 500);
    }
    adba_json_response([
        'ok' => true,
        'count' => count($clean),
        'items' => $clean,
        'updatedAt' => $payload['updatedAt'],
    ]);
}

adba_json_response(['error' => 'Método no permitido.'], 405);
