# ADBA Diseño (`www.adbadiseno.com`)

Sitio web oficial de **ADBA ad · Arte Digital Impresión Digital y Pre-prensa** (José T. Cuellar 79A Local H, Col. Obrera, 06800, CDMX · WhatsApp 55 8393 8608).

## Servicios Oficiales
1. **Diseño Gráfico** (`/estados/marca/`)
2. **Páginas Web** (`/estados/web/` + 5 sitios demo interactivos en `/demos/*`)
3. **Impresión Digital Konica Minolta 33–120 cm** (`/estados/impresion/`)
4. **DTF UV 3D** (`/estados/uv/` — simulador interactivo en 5 artículos rígidos + descarga PNG)
5. **DTF Textil** (`/estados/textil/` — simulador en 5 prendas y 8 colores + descarga PNG)
6. **Artículos Promocionales** (`/estados/promocionales/`)
7. **Soporte & Programas PC** (`/estados/soporte/`)

## Landings SEO CDMX
- `/servicios/diseno-web-cdmx/`
- `/servicios/impresion-digital-konica-cdmx/`
- `/servicios/dtf-uv-cdmx/`
- `/servicios/dtf-textil-cdmx/`
- `/servicios/branding-cdmx/`

## Panel `/admin/` y Seguridad
- **Sin contraseña por defecto en el código fuente** (fail-closed).
- **Secreto HMAC aleatorio independiente** almacenado en `data/session-secret.key` (o `ADBA_SESSION_SECRET`).
- **Rate limit persistente por IP** en login (`5/min`) y chat del Asesor (`30/min`).
- En **Hostinger Hosting Tradicional**, la rama `hostinger` despliega la exportación estática (`out/`) + backend ligero PHP 8 (`php-api/`) + `.htaccess` (gzip, cache inmutable, HSTS, CSP y bloqueo de `/data/`).

### Configurar contraseña inicial en Hostinger
Crea el archivo `public_html/data/set-password.txt` desde el Administrador de Archivos de Hostinger con tu contraseña privada (mínimo 8 caracteres) y abre `/admin/`. PHP la encripta automáticamente en `data/admin-auth.json` y borra `set-password.txt`.
