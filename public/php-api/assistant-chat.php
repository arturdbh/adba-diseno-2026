<?php
declare(strict_types=1);
require_once __DIR__ . '/_auth_lib.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    adba_json_response(['error' => 'Use POST con { "message": "..." }'], 405);
}

$body = adba_read_json_body();
$message = trim((string)($body['message'] ?? ''));
if ($message === '') {
    adba_json_response(['error' => 'Mensaje vacío.'], 400);
}

$pricesFile = adba_data_dir() . DIRECTORY_SEPARATOR . 'adba-prices.json';
$items = [];
if (file_exists($pricesFile)) {
    $decoded = json_decode((string)@file_get_contents($pricesFile), true);
    if (is_array($decoded['items'] ?? null)) {
        $items = $decoded['items'];
    }
}

$q = mb_strtolower($message, 'UTF-8');
$matches = [];
foreach ($items as $item) {
    $haystack = mb_strtolower(
        ($item['category'] ?? '') . ' ' . ($item['name'] ?? '') . ' ' . ($item['notes'] ?? ''),
        'UTF-8'
    );
    $words = array_filter(preg_split('/\s+/', $q) ?: [], fn($w) => mb_strlen($w, 'UTF-8') >= 3);
    foreach ($words as $w) {
        if (str_contains($haystack, $w)) {
            $matches[] = $item;
            break;
        }
    }
}

if (count($matches) > 0) {
    $lines = array_map(
        function ($m) {
            $p = $m['priceText'] ?? ($m['price'] ?? '');
            $extra = !empty($m['notes']) ? " — {$m['notes']}" : '';
            return "• {$m['name']}: {$p}{$extra}";
        },
        array_slice($matches, 0, 6)
    );
    adba_json_response([
        'ok' => true,
        'data' => [
            'source' => 'price_catalog',
            'reply' => "Precios vigentes en ADBA Diseño (Col. Obrera, CDMX):\n" . implode("\n", $lines) . "\n\n¿Deseas cotizar tu pedido por WhatsApp al 55 8393 8608?",
            'matchedPrices' => array_slice($matches, 0, 6),
            'escalateToHuman' => false,
            'whatsappUrl' => 'https://wa.me/525583938608?text=' . rawurlencode('Hola ADBA ad, consulté precios sobre: ' . $message),
        ],
    ]);
}

adba_json_response([
    'ok' => true,
    'data' => [
        'source' => 'human_escalation',
        'reply' => 'Gracias por escribir a ADBA Diseño (Col. Obrera, CDMX). Para darte una cotización exacta de este proyecto, te comunico directamente con Artur por WhatsApp al 55 8393 8608.',
        'matchedPrices' => [],
        'escalateToHuman' => true,
        'whatsappUrl' => 'https://wa.me/525583938608?text=' . rawurlencode('Hola ADBA ad, necesito cotización personalizada: ' . $message),
    ],
]);
