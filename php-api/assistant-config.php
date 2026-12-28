<?php
declare(strict_types=1);
require_once __DIR__ . '/_auth_lib.php';

/* ============================================================
   ASSISTANT CONFIG API (HOSTINGER PHP 8)
   Permite controlar al 100% desde /admin lo que responde el Asesor:
   saludo, promoción activa (vacía por defecto), horarios, entregas,
   mensaje de escalación y reglas personalizadas (Q&A).
   ============================================================ */

$configFile = adba_data_dir() . DIRECTORY_SEPARATOR . 'assistant-config.json';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

function adba_default_assistant_config(): array {
    return [
        'assistantName' => 'Asesor ADBA',
        'greeting' => "¡Hola! Qué gusto saludarte 👋 Cuéntame qué proyecto tienes en mente — puedo darte precios al momento, hacerte cuentas (ej. '20 termos' o '5 metros dtf textil') o pasarte directo a WhatsApp con el equipo.",
        'activePromo' => '',
        'hours' => 'Lunes a Viernes de 11:00 am a 6:30 pm.',
        'address' => 'José T. Cuellar 79A Local H, Col. Obrera, 06800, CDMX.',
        'depositPolicy' => '50% de anticipo al autorizar tu diseño y 50% contra entrega.',
        'deliveryTime' => '24 a 48 horas hábiles en producción regular.',
        'fallbackMessage' => '¡Con mucho gusto te ayudamos con ese proyecto! Como requiere revisar medidas o acabados especiales, dale clic aquí abajo y te atiendo personalmente en WhatsApp en unos minutos.',
        'customRules' => [
            [
                'id' => 'rule-archivos',
                'keywords' => 'formato, formatos, vector, vectores, png, pdf, dpi, resolucion, fondo blanco, archivo',
                'title' => 'Formatos de archivo',
                'answer' => '¡Sin problema! Lo ideal es enviarnos tu archivo en vector (AI, PDF, SVG o EPS) o en PNG sin fondo a 300 DPI. Y si solo lo tienes en JPG o con fondo blanco, no te preocupes: aquí en el taller te ayudamos a limpiarlo o vectorizarlo antes de producir.',
            ],
            [
                'id' => 'rule-envios',
                'keywords' => 'envio, envios, paqueteria, domicilio, uber flash',
                'title' => 'Entregas y envíos',
                'answer' => 'Puedes pasar a recoger directo a nuestro taller en Col. Obrera (CDMX), o si prefieres te lo mandamos por Uber Flash en CDMX o por paquetería a cualquier parte de México.',
            ],
        ],
    ];
}

function adba_read_assistant_config(string $file): array {
    $def = adba_default_assistant_config();
    if (!file_exists($file)) {
        return $def;
    }
    $raw = @file_get_contents($file);
    $decoded = is_string($raw) ? json_decode($raw, true) : null;
    if (!is_array($decoded)) {
        return $def;
    }
    return array_merge($def, $decoded);
}

if ($method === 'GET') {
    adba_json_response([
        'ok' => true,
        'config' => adba_read_assistant_config($configFile),
    ]);
}

if ($method === 'POST' || $method === 'PATCH') {
    if (!adba_is_admin_request()) {
        adba_json_response(['error' => 'No autorizado. Inicia sesión en /admin.'], 401);
    }
    $raw = file_get_contents('php://input');
    if ($raw === false || strlen($raw) > 131072) {
        adba_json_response(['error' => 'Configuración demasiado grande.'], 413);
    }
    $body = json_decode($raw, true);
    if (!is_array($body)) {
        adba_json_response(['error' => 'JSON inválido.'], 400);
    }

    $incoming = is_array($body['config'] ?? null) ? $body['config'] : $body;
    $current = adba_read_assistant_config($configFile);

    foreach (['assistantName', 'greeting', 'activePromo', 'hours', 'address', 'depositPolicy', 'deliveryTime', 'fallbackMessage'] as $field) {
        if (isset($incoming[$field]) && is_string($incoming[$field])) {
            $current[$field] = trim($incoming[$field]);
        }
    }

    if (isset($incoming['customRules']) && is_array($incoming['customRules'])) {
        $cleanRules = [];
        foreach (array_slice($incoming['customRules'], 0, 100) as $idx => $r) {
            if (!is_array($r)) continue;
            $kw = trim((string)($r['keywords'] ?? ''));
            $ans = trim((string)($r['answer'] ?? ''));
            if ($kw === '' || $ans === '') continue;
            $cleanRules[] = [
                'id' => trim((string)($r['id'] ?? '')) ?: ('rule-' . $idx . '-' . time()),
                'keywords' => $kw,
                'title' => trim((string)($r['title'] ?? 'Respuesta personalizada')) ?: 'Respuesta personalizada',
                'answer' => $ans,
            ];
        }
        $current['customRules'] = $cleanRules;
    }

    $current['updatedAt'] = gmdate('c');
    $ok = @file_put_contents($configFile, json_encode($current, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)) !== false;
    if (!$ok) {
        adba_json_response(['error' => 'No se pudo guardar data/assistant-config.json en el servidor.'], 500);
    }

    adba_json_response([
        'ok' => true,
        'config' => $current,
    ]);
}

adba_json_response(['error' => 'Método no permitido.'], 405);
