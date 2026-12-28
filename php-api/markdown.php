<?php
declare(strict_types=1);

/* ============================================================
   ADBA MARKDOWN NEGOTIATION ENDPOINT (Accept: text/markdown)
   Serves compact, low-token Markdown representations of key pages
   for AI agents (ChatGPT, Claude, Perplexity, etc.).
   ============================================================ */

$rawPath = is_string($_GET['path'] ?? null) ? trim($_GET['path']) : '/';
$path = '/' . trim($rawPath, '/');
if ($path !== '/') {
    $path .= '/';
}

header('Content-Type: text/markdown; charset=utf-8');
header('Vary: Accept');
header('Cache-Control: public, max-age=3600');
header('X-Content-Signal: search=yes, ai-input=yes, ai-train=no');

$pages = [
    '/estados/marca/' => <<<'MD'
# Diseño Gráfico y Branding · ADBA Diseño CDMX

- **URL:** https://www.adbadiseno.com/estados/marca/
- **WhatsApp directo:** https://www.adbadiseno.com/w/ (+52 55 8393 8608)

## Qué incluye
- Logotipos vectoriales editables (AI, PDF, SVG, PNG HD).
- Manual de identidad visual y calibración de color Pantone.
- Papelería corporativa, tarjetas mate/brillo, menús, catálogos y sistemas visuales para redes sociales.
- Entregas regulares en 24–48 h en Col. Obrera, CDMX y envíos a todo México.
MD,
    '/estados/web/' => <<<'MD'
# Páginas Web en México · ADBA Diseño CDMX

- **URL:** https://www.adbadiseno.com/estados/web/
- **WhatsApp directo:** https://www.adbadiseno.com/w/ (+52 55 8393 8608)

## 5 Paquetes Transparentes (MXN + IVA)
1. **Inicial / Emprendedor — $3,500 + IVA:** Landing page directa + WhatsApp + SSL. Demo: https://www.adbadiseno.com/demos/inicial/
2. **WordPress Autoadministrable — $5,500 + IVA:** Hasta 5 secciones editables. Demo: https://www.adbadiseno.com/demos/wordpress/
3. **Pyme Pro + Agente IA 24/7 — $7,500 + IVA (Más pedido):** Sitio corporativo + cotizador inteligente IA + SEO local. Demo: https://www.adbadiseno.com/demos/pyme_ia/
4. **Tienda Virtual E-Commerce — $10,500 + IVA:** Catálogo, carrito y pasarela de pagos en México. Demo: https://www.adbadiseno.com/demos/tienda/
5. **Shopify / Sistemas a Medida — Desde $14,500 + IVA:** Integraciones avanzadas, ERP, dashboards y automatizaciones. Demo: https://www.adbadiseno.com/demos/medida/

*Dominio .com, Hosting y Certificado SSL incluidos el 1er año en paquetes 1 al 4. Planes de mantenimiento web opcionales disponibles.*
MD,
    '/estados/impresion/' => <<<'MD'
# Impresión Digital Konica Minolta · ADBA Diseño CDMX

- **URL:** https://www.adbadiseno.com/estados/impresion/
- **WhatsApp directo:** https://www.adbadiseno.com/w/ (+52 55 8393 8608)

## Especificaciones
- Prensa digital profesional Konica Minolta a todo color CMYK.
- Formatos desde tabloide rebasado **33 × 48 cm** hasta formato panorámico **33 × 120 cm**.
- Sustratos: couché 300g, cartulina sulfatada, opalina, adhesivo y papeles especiales.
- Ideal para menús desplegables, pósters panorámicos, catálogos, trípticos, tarjetas y etiquetas desde 1 prueba.
- Entrega regular 24–48 h en José T. Cuellar 79A Local H, Col. Obrera, CDMX.
MD,
    '/estados/uv/' => <<<'MD'
# DTF UV 3D para Rígidos · ADBA Diseño CDMX

- **URL:** https://www.adbadiseno.com/estados/uv/
- **Simulador interactivo:** https://www.adbadiseno.com/estados/uv/
- **WhatsApp directo:** https://www.adbadiseno.com/w/ (+52 55 8393 8608)

## Especificaciones
- Relieve 3D brillante con barniz UV, aplicación en frío (pega y listo, sin calor).
- Resistente al agua, lavado y rayones.
- Ideal para termos, tazas, vidrio, acrílico, metal, libretas y empaques corporativos.
MD,
    '/estados/textil/' => <<<'MD'
# DTF Textil HD · ADBA Diseño CDMX

- **URL:** https://www.adbadiseno.com/estados/textil/
- **Simulador interactivo:** https://www.adbadiseno.com/estados/textil/
- **WhatsApp directo:** https://www.adbadiseno.com/w/ (+52 55 8393 8608)

## Especificaciones
- Base blanca ultra opaca y poliamida elástica de tacto suave que no se cuartea.
- Colores vivos sobre playeras negras, blancas, sudaderas, gorras y uniformes.
- Venta por metro lineal listo para planchar o prenda terminada desde 1 pieza hasta mayoreo.
MD,
    '/estados/promocionales/' => <<<'MD'
# Artículos Promocionales Personalizados · ADBA Diseño CDMX

- **URL:** https://www.adbadiseno.com/estados/promocionales/
- **WhatsApp directo:** https://www.adbadiseno.com/w/ (+52 55 8393 8608)

## Catálogo
- Termos insulados matte y acero inoxidable, tazas, libretas ejecutivas, plumas de aluminio, acrílicos y welcome kits corporativos.
- Personalización con DTF UV 3D o grabado, precios por volumen y entregas en 24–48 h.
MD,
    '/estados/soporte/' => <<<'MD'
# Soporte PC y Estaciones de Diseño · ADBA Diseño CDMX

- **URL:** https://www.adbadiseno.com/estados/soporte/
- **WhatsApp directo:** https://www.adbadiseno.com/w/ (+52 55 8393 8608)

## Servicios
- Actualización de discos SSD y memoria RAM para acelerar laptops y PCs lentas.
- Mantenimiento preventivo, limpieza térmica y diagnóstico.
- Instalación limpia de sistema operativo y programas profesionales de diseño.
MD,
    '/about/' => <<<'MD'
# Acerca de ADBA Diseño

ADBA Diseño (*Arte Digital Impresión Digital y Pre-prensa*) es un estudio creativo y taller propio de producción ubicado en **José T. Cuellar 79A Local H, Col. Obrera, Cuauhtémoc, C.P. 06800, Ciudad de México** (Lunes a Viernes de 11:00 am a 6:30 pm).

Integramos bajo un mismo techo Diseño Gráfico, Desarrollo de Páginas Web en México, Impresión Digital Konica Minolta (33×48 hasta 33×120 cm), DTF UV 3D, DTF Textil HD, Artículos Promocionales y Soporte PC, con entregas regulares en 24–48 h y envíos a todo México.
MD,
    '/acerca/' => <<<'MD'
# Acerca de ADBA Diseño

ADBA Diseño (*Arte Digital Impresión Digital y Pre-prensa*) es un estudio creativo y taller propio de producción ubicado en **José T. Cuellar 79A Local H, Col. Obrera, Cuauhtémoc, C.P. 06800, Ciudad de México**.

Integramos bajo un mismo techo Diseño Gráfico, Desarrollo de Páginas Web en México, Impresión Digital Konica Minolta (33×48 hasta 33×120 cm), DTF UV 3D, DTF Textil HD, Artículos Promocionales y Soporte PC, con entregas regulares en 24–48 h y envíos a todo México.
MD,
    '/contacto/' => <<<'MD'
# Contacto · ADBA Diseño CDMX

- **WhatsApp directo:** https://www.adbadiseno.com/w/ (+52 55 8393 8608)
- **Teléfono:** +52 55 8393 8608
- **Correo oficial:** artur@adbadiseno.com
- **Dirección:** José T. Cuellar 79A Local H, Col. Obrera, Cuauhtémoc, C.P. 06800, CDMX
- **Horario:** Lunes a Viernes de 11:00 am a 6:30 pm
- **Redes oficiales:** [Facebook](https://www.facebook.com/adbadiseno) · [Instagram](https://www.instagram.com/arturdbh/) · [TikTok](https://www.tiktok.com/@arturodbh)
MD,
    '/privacidad/' => <<<'MD'
# Política de Privacidad · ADBA Diseño

- **Responsable:** ADBA Diseño — Arte Digital Impresión Digital y Pre-prensa (José T. Cuellar 79A Local H, Col. Obrera, 06800, CDMX).
- **Horario:** Lunes a Viernes de 11:00 am a 6:30 pm.
- **Contacto ARCO:** artur@adbadiseno.com · +52 55 8393 8608.
- **Uso de datos (LFPDPPP México):** Exclusivamente para cotización, producción, entrega y facturación CFDI. Nunca vendemos ni compartimos datos personales con terceros.
MD,
    '/aviso-legal/' => <<<'MD'
# Aviso Legal y Privacidad · ADBA Diseño

- **Responsable:** ADBA Diseño — Arte Digital Impresión Digital y Pre-prensa (José T. Cuellar 79A Local H, Col. Obrera, 06800, CDMX).
- **Contacto de privacidad:** artur@adbadiseno.com · +52 55 8393 8608.
- **Privacidad (LFPDPPP México):** Los datos proporcionados voluntariamente vía WhatsApp, correo o cotizaciones se utilizan exclusivamente para elaborar presupuestos, producir pedidos y facturación. No vendemos ni compartimos datos personales con terceros.
- **Precios y Facturación:** Todos los precios publicados están expresados en pesos mexicanos (MXN) más IVA (+ IVA).
- **Propiedad Intelectual:** Diseñado por: ADBA Diseño 2027. Todos los derechos reservados.
MD,
];

if (isset($pages[$path])) {
    $out = $pages[$path] . "\n\n---\n- [Inicio Markdown](https://www.adbadiseno.com/index.md) · [llms.txt](https://www.adbadiseno.com/llms.txt) · [MCP Server Card](https://www.adbadiseno.com/.well-known/mcp/server-card.json)\n";
    header('X-Markdown-Tokens: ' . (int) ceil(strlen($out) / 4));
    echo $out;
    exit;
}

// Default: serve public/index.md
$indexMd = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'index.md';
if (file_exists($indexMd)) {
    $out = (string) file_get_contents($indexMd);
    header('X-Markdown-Tokens: ' . (int) ceil(strlen($out) / 4));
    echo $out;
    exit;
}

echo "# ADBA Diseño CDMX\n\nVisita https://www.adbadiseno.com/ o consulta https://www.adbadiseno.com/llms.txt\n";
