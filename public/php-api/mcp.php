<?php
declare(strict_types=1);

/* ============================================================
   ADBA PUBLIC READ-ONLY MCP SERVER (JSON-RPC 2.0 / Streamable HTTP)
   Endpoint: https://www.adbadiseno.com/api/mcp
   Card:     https://www.adbadiseno.com/.well-known/mcp/server-card.json
   ============================================================ */

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$serverInfo = [
    'name' => 'adba-diseno-mcp',
    'title' => 'ADBA Diseño CDMX — Catálogo, Precios y Cotizador MCP',
    'version' => '1.0.0',
];

$servicesData = [
    ['id' => 'marca', 'name' => 'Diseño Gráfico y Branding', 'url' => 'https://www.adbadiseno.com/estados/marca/', 'delivery' => '24–48 h', 'summary' => 'Logotipos vectoriales, manual Pantone, tarjetas y redes sociales.'],
    ['id' => 'web', 'name' => 'Páginas Web en México', 'url' => 'https://www.adbadiseno.com/estados/web/', 'delivery' => '5–15 días hábiles', 'summary' => '5 paquetes transparentes desde $3,500 MXN + IVA con 5 demos en vivo.'],
    ['id' => 'impresion', 'name' => 'Impresión Digital Konica Minolta', 'url' => 'https://www.adbadiseno.com/estados/impresion/', 'delivery' => '24–48 h', 'summary' => 'Prensa digital CMYK desde 33×48 cm hasta panorámico 33×120 cm en couché 300g, sulfatada, opalina y adhesivo.'],
    ['id' => 'uv', 'name' => 'DTF UV 3D para Rígidos', 'url' => 'https://www.adbadiseno.com/estados/uv/', 'delivery' => '24–48 h', 'summary' => 'Relieve 3D brillante con barniz, sin calor, resistente al agua para termos, tazas, vidrio y metal.'],
    ['id' => 'textil', 'name' => 'DTF Textil HD', 'url' => 'https://www.adbadiseno.com/estados/textil/', 'delivery' => '24–48 h', 'summary' => 'Base blanca ultra opaca y tacto suave para playeras negras/blancas, hoodies, gorras y por metro lineal.'],
    ['id' => 'promocionales', 'name' => 'Artículos Promocionales', 'url' => 'https://www.adbadiseno.com/estados/promocionales/', 'delivery' => '24–48 h', 'summary' => 'Termos matte/acero, libretas, plumas, acrílicos y kits corporativos por volumen.'],
    ['id' => 'soporte', 'name' => 'Soporte PC', 'url' => 'https://www.adbadiseno.com/estados/soporte/', 'delivery' => '24–48 h', 'summary' => 'Actualización SSD/RAM, mantenimiento preventivo y programas de diseño.'],
];

$webPackages = [
    ['id' => 'inicial', 'name' => 'Inicial / Emprendedor', 'priceMxn' => 3500, 'tax' => '+ IVA', 'firstYearIncluded' => true, 'demoUrl' => 'https://www.adbadiseno.com/demos/inicial/'],
    ['id' => 'wordpress', 'name' => 'WordPress Autoadministrable', 'priceMxn' => 5500, 'tax' => '+ IVA', 'firstYearIncluded' => true, 'demoUrl' => 'https://www.adbadiseno.com/demos/wordpress/'],
    ['id' => 'pyme_ia', 'name' => 'Pyme Pro + Agente IA 24/7', 'priceMxn' => 7500, 'tax' => '+ IVA', 'firstYearIncluded' => true, 'popular' => true, 'demoUrl' => 'https://www.adbadiseno.com/demos/pyme_ia/'],
    ['id' => 'tienda', 'name' => 'Tienda Virtual E-Commerce', 'priceMxn' => 10500, 'tax' => '+ IVA', 'firstYearIncluded' => true, 'demoUrl' => 'https://www.adbadiseno.com/demos/tienda/'],
    ['id' => 'medida', 'name' => 'Shopify / Sistemas a Medida', 'priceMxn' => 14500, 'priceNote' => 'Desde $14,500 + IVA', 'tax' => '+ IVA', 'firstYearIncluded' => false, 'demoUrl' => 'https://www.adbadiseno.com/demos/medida/'],
];

$contactInfo = [
    'company' => 'ADBA Diseño — Arte Digital Impresión Digital y Pre-prensa',
    'website' => 'https://www.adbadiseno.com/',
    'whatsapp' => '+52 55 8393 8608',
    'whatsappUrl' => 'https://www.adbadiseno.com/w/',
    'email' => 'artur@adbadiseno.com',
    'address' => 'José T. Cuellar 79A Local H, Col. Obrera, Cuauhtémoc, C.P. 06800, Ciudad de México, México',
    'hours' => 'Lunes a Viernes de 11:00 am a 6:30 pm (CDMX)',
    'social' => [
        'facebook' => 'https://www.facebook.com/adbadiseno',
        'instagram' => 'https://www.instagram.com/arturdbh/',
        'tiktok' => 'https://www.tiktok.com/@arturodbh',
    ],
];

$toolsSpec = [
    [
        'name' => 'list_services',
        'description' => 'Devuelve el catálogo oficial de los 7 servicios de ADBA Diseño con URLs, tiempos de entrega y características.',
        'inputSchema' => ['type' => 'object', 'properties' => (object)[], 'additionalProperties' => false],
    ],
    [
        'name' => 'get_web_packages',
        'description' => 'Lista los 5 paquetes de Páginas Web en México con precios en MXN (+ IVA) y enlaces a demos en vivo.',
        'inputSchema' => ['type' => 'object', 'properties' => (object)[], 'additionalProperties' => false],
    ],
    [
        'name' => 'estimate_quote',
        'description' => 'Genera una orientación de cotización y enlace directo de WhatsApp prellenado para cualquier servicio de ADBA Diseño.',
        'inputSchema' => [
            'type' => 'object',
            'properties' => [
                'service' => ['type' => 'string', 'description' => 'Servicio: marca, web, impresion, uv, textil, promocionales o soporte'],
                'details' => ['type' => 'string', 'description' => 'Cantidad, medidas o paquete deseado'],
            ],
            'required' => ['service'],
        ],
    ],
    [
        'name' => 'get_contact_info',
        'description' => 'Devuelve dirección en Col. Obrera CDMX, horario, WhatsApp, correo oficial y redes verificadas.',
        'inputSchema' => ['type' => 'object', 'properties' => (object)[], 'additionalProperties' => false],
    ],
];

$resourcesSpec = [
    ['uri' => 'https://www.adbadiseno.com/llms.txt', 'name' => 'llms.txt', 'description' => 'Resumen estructurado del sitio para LLMs', 'mimeType' => 'text/plain'],
    ['uri' => 'https://www.adbadiseno.com/llms-full.txt', 'name' => 'llms-full.txt', 'description' => 'Base de conocimiento completa de servicios, precios y FAQ', 'mimeType' => 'text/plain'],
];

if ($method === 'GET') {
    echo json_encode([
        'ok' => true,
        'protocolVersion' => '2025-06-18',
        'serverInfo' => $serverInfo,
        'serverCard' => 'https://www.adbadiseno.com/.well-known/mcp/server-card.json',
        'capabilities' => ['tools' => ['listChanged' => false], 'resources' => ['subscribe' => false, 'listChanged' => false]],
        'tools' => array_map(static fn(array $t) => $t['name'], $toolsSpec),
    ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

if ($method !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method Not Allowed']);
    exit;
}

$raw = file_get_contents('php://input');
$req = is_string($raw) ? json_decode($raw, true) : null;
if (!is_array($req) || empty($req['method'])) {
    http_response_code(400);
    echo json_encode(['jsonrpc' => '2.0', 'id' => null, 'error' => ['code' => -32600, 'message' => 'Invalid JSON-RPC Request']]);
    exit;
}

$id = $req['id'] ?? null;
$rpcMethod = (string) $req['method'];
$params = is_array($req['params'] ?? null) ? $req['params'] : [];

if ($rpcMethod === 'notifications/initialized') {
    http_response_code(202);
    exit;
}

function mcp_ok($id, $result): void {
    echo json_encode(['jsonrpc' => '2.0', 'id' => $id, 'result' => $result], JSON_UNESCAPED_UNICODE);
    exit;
}

function mcp_err($id, int $code, string $msg): void {
    echo json_encode(['jsonrpc' => '2.0', 'id' => $id, 'error' => ['code' => $code, 'message' => $msg]], JSON_UNESCAPED_UNICODE);
    exit;
}

switch ($rpcMethod) {
    case 'initialize':
        mcp_ok($id, [
            'protocolVersion' => '2025-06-18',
            'serverInfo' => $serverInfo,
            'capabilities' => [
                'tools' => ['listChanged' => false],
                'resources' => ['subscribe' => false, 'listChanged' => false],
            ],
        ]);
    case 'ping':
        mcp_ok($id, (object)[]);
    case 'tools/list':
        mcp_ok($id, ['tools' => $toolsSpec]);
    case 'tools/call':
        $name = (string) ($params['name'] ?? '');
        $args = is_array($params['arguments'] ?? null) ? $params['arguments'] : [];
        if ($name === 'list_services') {
            mcp_ok($id, ['content' => [['type' => 'text', 'text' => json_encode($servicesData, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT)]]]);
        }
        if ($name === 'get_web_packages') {
            mcp_ok($id, ['content' => [['type' => 'text', 'text' => json_encode($webPackages, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT)]]]);
        }
        if ($name === 'get_contact_info') {
            mcp_ok($id, ['content' => [['type' => 'text', 'text' => json_encode($contactInfo, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT)]]]);
        }
        if ($name === 'estimate_quote') {
            $svc = trim((string) ($args['service'] ?? 'general'));
            $det = trim((string) ($args['details'] ?? ''));
            $msg = "Hola ADBA Diseño, quiero cotizar {$svc}" . ($det !== '' ? " ({$det})" : '') . '.';
            $res = [
                'service' => $svc,
                'details' => $det,
                'currency' => 'MXN (+ IVA)',
                'deliveryRegular' => '24–48 h hábiles (impresión/DTF/promos) · 5–15 días (web)',
                'whatsappDirectUrl' => 'https://wa.me/525583938608?text=' . rawurlencode($msg),
                'catalogUrl' => 'https://www.adbadiseno.com/',
            ];
            mcp_ok($id, ['content' => [['type' => 'text', 'text' => json_encode($res, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT)]]]);
        }
        mcp_err($id, -32602, "Unknown tool: {$name}");
    case 'resources/list':
        mcp_ok($id, ['resources' => $resourcesSpec]);
    case 'resources/read':
        $uri = (string) ($params['uri'] ?? '');
        $root = dirname(__DIR__);
        $file = ($uri === 'https://www.adbadiseno.com/llms-full.txt') ? "$root/llms-full.txt" : "$root/llms.txt";
        $txt = file_exists($file) ? (string) file_get_contents($file) : '';
        mcp_ok($id, ['contents' => [['uri' => $uri, 'mimeType' => 'text/plain', 'text' => $txt]]]);
    default:
        mcp_err($id, -32601, "Method not found: {$rpcMethod}");
}
