<?php
declare(strict_types=1);
require_once __DIR__ . '/_auth_lib.php';

/* ============================================================
   LIVE SITE CONTENT CMS (HOSTINGER SHARED HOSTING PHP 8)
   Guarda y entrega cualquier texto editado en vivo del sitio
   en data/site-content.json (títulos, descripciones, cintillo,
   paquetes web, preguntas frecuentes, dirección y contacto).
   ============================================================ */

$contentFile = adba_data_dir() . DIRECTORY_SEPARATOR . 'site-content.json';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

function adba_read_site_content(string $file): array {
    if (!file_exists($file)) {
        return ['texts' => new stdClass(), 'updatedAt' => null];
    }
    $raw = @file_get_contents($file);
    $decoded = is_string($raw) ? json_decode($raw, true) : null;
    if (!is_array($decoded) || !isset($decoded['texts']) || !is_array($decoded['texts'])) {
        return ['texts' => new stdClass(), 'updatedAt' => null];
    }
    return [
        'texts' => $decoded['texts'],
        'updatedAt' => $decoded['updatedAt'] ?? null,
    ];
}

if ($method === 'GET') {
    $data = adba_read_site_content($contentFile);
    adba_json_response([
        'ok' => true,
        'texts' => $data['texts'],
        'updatedAt' => $data['updatedAt'],
    ]);
}

if ($method === 'POST' || $method === 'PATCH') {
    if (!adba_is_admin_request()) {
        adba_json_response(['error' => 'No autorizado. Inicia sesión en /admin para editar textos.'], 401);
    }

    // Read larger body up to 256 KB for full-site texts
    $raw = file_get_contents('php://input');
    if ($raw === false || strlen($raw) > 262144) {
        adba_json_response(['error' => 'Contenido demasiado grande (máx 256 KB).'], 413);
    }
    $body = json_decode($raw, true);
    if (!is_array($body)) {
        adba_json_response(['error' => 'JSON inválido.'], 400);
    }

    $existing = adba_read_site_content($contentFile);
    $texts = is_array($existing['texts']) ? $existing['texts'] : [];

    if (isset($body['resetAll']) && $body['resetAll'] === true) {
        $texts = [];
    } elseif (isset($body['key']) && is_string($body['key'])) {
        $k = trim($body['key']);
        if ($k !== '' && strlen($k) <= 120) {
            if (($body['value'] ?? null) === null || $body['value'] === '') {
                unset($texts[$k]);
            } elseif (is_string($body['value'])) {
                $texts[$k] = $body['value'];
            }
        }
    } elseif (isset($body['texts']) && is_array($body['texts'])) {
        $mode = ($body['mode'] ?? 'merge') === 'replace' ? 'replace' : 'merge';
        if ($mode === 'replace') {
            $texts = [];
        }
        foreach ($body['texts'] as $k => $v) {
            if (!is_string($k) || strlen($k) > 120) {
                continue;
            }
            if ($v === null || $v === '') {
                unset($texts[$k]);
            } elseif (is_string($v)) {
                $texts[$k] = $v;
            }
        }
    } else {
        adba_json_response(['error' => 'Envía { texts: {...} } o { key, value }.'], 400);
    }

    $payload = [
        'updatedAt' => gmdate('c'),
        'texts' => $texts,
    ];
    $ok = @file_put_contents(
        $contentFile,
        json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)
    ) !== false;
    if (!$ok) {
        adba_json_response(['error' => 'No se pudo escribir data/site-content.json en el servidor.'], 500);
    }

    adba_json_response([
        'ok' => true,
        'texts' => count($texts) > 0 ? $texts : new stdClass(),
        'count' => count($texts),
        'updatedAt' => $payload['updatedAt'],
    ]);
}

adba_json_response(['error' => 'Método no permitido.'], 405);
