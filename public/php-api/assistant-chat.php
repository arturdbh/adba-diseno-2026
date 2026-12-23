<?php
declare(strict_types=1);
require_once __DIR__ . '/_auth_lib.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    adba_json_response(['error' => 'Use POST con { "message": "..." }'], 405);
}

$rate = adba_check_rate_limit('assistant-chat', 30, 60);
if (!$rate['allowed']) {
    header('Retry-After: ' . $rate['retryAfter']);
    adba_json_response(['error' => 'Límite de consultas excedido. Intenta en unos segundos.'], 429);
}

$body = adba_read_json_body(4096);
$message = trim((string)($body['message'] ?? ''));
if ($message === '' || mb_strlen($message, 'UTF-8') > 500) {
    adba_json_response(['error' => 'Mensaje vacío o demasiado largo (máximo 500 caracteres).'], 400);
}

$pricesFile = adba_data_dir() . DIRECTORY_SEPARATOR . 'adba-prices.json';
$items = [];
if (file_exists($pricesFile)) {
    $decoded = json_decode((string)@file_get_contents($pricesFile), true);
    if (is_array($decoded['items'] ?? null)) {
        $items = $decoded['items'];
    }
}

$configFile = adba_data_dir() . DIRECTORY_SEPARATOR . 'assistant-config.json';
$config = [];
if (file_exists($configFile)) {
    $decCfg = json_decode((string)@file_get_contents($configFile), true);
    if (is_array($decCfg)) {
        $config = $decCfg;
    }
}

$q = mb_strtolower($message, 'UTF-8');

// 1. Check custom rules from /admin first
foreach (($config['customRules'] ?? []) as $rule) {
    $kws = array_filter(array_map('trim', explode(',', mb_strtolower((string)($rule['keywords'] ?? ''), 'UTF-8'))));
    foreach ($kws as $kw) {
        if ($kw !== '' && str_contains($q, $kw)) {
            adba_json_response([
                'ok' => true,
                'data' => [
                    'source' => 'custom_rule',
                    'reply' => (string)$rule['answer'],
                    'matchedPrices' => [],
                    'escalateToHuman' => false,
                ],
            ]);
        }
    }
}

// 2. Match prices & optional quantity calculation
$strippedDims = preg_replace('/\d+\s*[x×]\s*\d+\s*(cm|mm)?/i', ' ', $q);
$qty = null;
if (preg_match('/\b(\d+(?:\.\d+)?)\b/', (string)$strippedDims, $qm)) {
    $val = (float)$qm[1];
    if ($val > 0 && $val <= 100000) {
        $qty = $val;
    }
}

$matches = [];
$words = array_filter(preg_split('/[^a-záéíóúñ0-9]+/u', $q) ?: [], fn($w) => mb_strlen($w, 'UTF-8') >= 3 && !is_numeric($w));
foreach ($items as $item) {
    $haystack = mb_strtolower(($item['category'] ?? '') . ' ' . ($item['name'] ?? '') . ' ' . ($item['notes'] ?? ''), 'UTF-8');
    $score = 0;
    foreach ($words as $w) {
        if (str_contains($haystack, $w)) {
            $score += 2;
        }
    }
    if ($score > 0) {
        $matches[] = ['item' => $item, 'score' => $score];
    }
}
usort($matches, fn($a, $b) => $b['score'] <=> $a['score']);

if (count($matches) > 0) {
    $top = $matches[0]['item'];
    $unitPrice = null;
    if (isset($top['numericPrice']) && is_numeric($top['numericPrice'])) {
        $unitPrice = (float)$top['numericPrice'];
    } elseif (preg_match('/\d+(?:\.\d{1,2})?/', str_replace(',', '', (string)($top['priceText'] ?? '')), $pm)) {
        $unitPrice = (float)$pm[0];
    }

    if ($qty !== null && $unitPrice !== null && $unitPrice > 0) {
        $subtotal = $qty * $unitPrice;
        $wantsIva = str_contains($q, 'iva') || str_contains($q, 'factura');
        $total = $wantsIva ? $subtotal * 1.16 : $subtotal;
        $anticipo = $total * 0.5;
        $reply = sprintf(
            "¡Listo! Aquí tienes tu estimado aproximado:\n• %s × %s ($%s c/u) = $%s MXN\n%sTotal estimado: $%s MXN\nTrabajamos con 50%% de anticipo ($%s MXN) y el resto al entregar.",
            $qty,
            $top['name'],
            number_format($unitPrice, 0, '.', ','),
            number_format($subtotal, 0, '.', ','),
            $wantsIva ? "• IVA (16%): $" . number_format($subtotal * 0.16, 2, '.', ',') . " MXN\n" : '',
            number_format($total, 2, '.', ','),
            number_format($anticipo, 2, '.', ',')
        );
        adba_json_response([
            'ok' => true,
            'data' => [
                'source' => 'price_calculator',
                'reply' => $reply,
                'matchedPrices' => [$top],
                'escalateToHuman' => false,
                'whatsappUrl' => 'https://wa.me/525583938608?text=' . rawurlencode('Hola ADBA Diseño, estuve cotizando: ' . $message),
            ],
        ]);
    }

    $slice = array_map(fn($x) => $x['item'], array_slice($matches, 0, 6));
    $lines = array_map(function ($m) {
        $p = $m['priceText'] ?? ($m['price'] ?? '');
        $extra = !empty($m['notes']) ? " — {$m['notes']}" : '';
        return "• {$m['name']}: {$p}{$extra}";
    }, $slice);

    adba_json_response([
        'ok' => true,
        'data' => [
            'source' => 'price_catalog',
            'reply' => "¡Claro! Aquí tienes los precios vigentes:\n" . implode("\n", $lines) . "\n\nSi me dices cuántas piezas o metros necesitas, te saco el total aquí mismo o lo vemos directo en WhatsApp.",
            'matchedPrices' => $slice,
            'escalateToHuman' => false,
            'whatsappUrl' => 'https://wa.me/525583938608?text=' . rawurlencode('Hola ADBA Diseño, consulté precios sobre: ' . $message),
        ],
    ]);
}

$fallback = (string)($config['fallbackMessage'] ?? '¡Con mucho gusto te ayudamos con ese proyecto! Como requiere revisar medidas o acabados especiales, dale clic aquí abajo y te atiendo personalmente en WhatsApp en unos minutos.');
adba_json_response([
    'ok' => true,
    'data' => [
        'source' => 'human_escalation',
        'reply' => $fallback,
        'matchedPrices' => [],
        'escalateToHuman' => true,
        'whatsappUrl' => 'https://wa.me/525583938608?text=' . rawurlencode('Hola ADBA Diseño, te escribo desde la página web sobre: ' . $message),
    ],
]);
