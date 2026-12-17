# ADR-020
# Control Center Detailed UX Specification

## Estado
APROBADO

---

## 1. Objetivo y Filosofía de Diseño

El **ADBA Control Center** (`/admin`) es la cabina de mando operativa de **ADBA EXPERIENCE OS**. No es un CRUD administrativo genérico; es un centro de dirección diseñado para que **Dirección, Marketing, Diseño, Ventas y Producción** gobiernen la plataforma completa sin tocar código.

### Reglas UX Innegociables
1. **Regla de los 3 Clics:** cualquier cambio crítico (cambiar Hero, activar Oferta del Mes, cambiar World Mode, aprobar Post, escalar Lead o hacer Rollback) debe completarse en **≤ 3 clics**.
2. **Cero Destrucción Silenciosa:** ninguna acción ejecuta `DELETE` físico; todo usa *Soft Delete* (`active = false` / `archived`) y las acciones críticas disparan **Multi-Aprobación (ADR-016)**.
3. **Preview & Rollback Inmediato:** cada cambio en `world_state` muestra un resumen visual previo, registra `audit_logs` y genera un `world_snapshot` reversible en **1 clic (`RTO < 10s`)**.
4. **Visibilidad Gobernada por RBAC (ADR-016):** cada rol (`SUPER_ADMIN`, `ADMIN`, `MARKETING`, `PRODUCTION`, `SALES`, `VIEWER`) ve únicamente los módulos y botones que puede operar.

---

## 2. Arquitectura de Cabina (Shell Persistente)

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ TOP BAR · [← Ver Sitio]  ADBA CONTROL CENTER   [Modos: Dir|Op|Mkt|Prod|Cre]│
│           [World State #N]  [Safety: OK]  [Alertas Hot Leads (2)]  [Perfil]│
├──────────────────────┬─────────────────────────────────────────────────────┤
│ LEFT RAIL            │ MAIN WORKSPACE (Widgets + Acción Directa)           │
│ 01. Dashboard Vivo   │                                                     │
│ 02. World Control    │   [Zona de KPIs / Estado Activo]                    │
│ 03. Experience & DNA │                                                     │
│ 04. Cintillo & Ofer. │   [Editor / Tablero Operativo de la Pantalla]       │
│ 05. Portafolio & CMS │                                                     │
│ 06. WhatsApp & Leads │                                                     │
│ 07. BOS Producción   │   [Barra de Publicación / Rollback / Auditoría]     │
│ 08. SEO Factory      │                                                     │
│ 09. Social Control   │                                                     │
│ 10. IA, Bus & Lab    │                                                     │
│ ──────────────────── │                                                     │
│ WORLD SNAPSHOTS      │                                                     │
│ #12 Luxury + Web [↺] │                                                     │
│ #11 Creator + UV [↺] │                                                     │
└──────────────────────┴─────────────────────────────────────────────────────┘
```

### 5 Modos Operativos de Cabina
| Modo | Rol Típico | Pantallas Priorizadas |
|---|---|---|
| **Modo Dirección** | Dueño / `SUPER_ADMIN` | Dashboard Vivo · World Control · Runtime Loop (Aprobaciones) · Scorecards |
| **Modo Operador** | `ADMIN` / `SALES` | WhatsApp Control · Cotizaciones · Promociones del Mes · Leads Calientes |
| **Modo Marketing** | `MARKETING` | Social Control (FB/IG) · SEO CDMX Factory · Campañas · A/B Lab |
| **Modo Producción** | `PRODUCTION` | BOS Production Board (Kanban taller) · Pre-prensa Archivos · Entregas |
| **Modo Creativo** | Diseño / `ADMIN` | Visual Genome · Asset Library & Reviews · Scenes · Themes · Stories |

---

## 3. Especificación Pantalla por Pantalla

### Pantalla 01 · Dashboard Vivo (Home del Control Center)
- **Propósito:** fotografía operativa en 5 segundos sin ruido.
- **Widgets (reordenables):**
  1. *Estado del Mundo Actual:* Tema, World Mode, Hero protagonista, Oferta activa y semáforo de *Experience Safety Guardrails*.
  2. *Pulso Comercial Hoy:* Visitantes activos (`online_visitors < 5m`), Leads nuevos, WhatsApps iniciados, Cotizaciones en borrador y Leads calientes esperando humano.
  3. *Bandeja de Aprobación del Runtime Loop:* tarjetas de recomendaciones estratégicas (*"Diseño Web convierte 4× más → Subir prioridad"*) con botones **[Aprobar y Ejecutar]** / **[Descartar]**.
  4. *Ranking de Servicios:* Web, DTF UV, Promocionales, DTF Textil, Branding por conversión real.
- **APIs consumidas:** `GET /api/v1/health`, `GET /api/v1/world`, `GET /api/director/build-experience`, `GET /api/v1/analytics`.

### Pantalla 02 · World Control (`experience_world_state`)
- **Propósito:** gobernar toda la plataforma desde un único panel.
- **Controles:**
  - Selector de **6 World Modes** (`NORMAL`, `SALES`, `PORTFOLIO`, `WEB_FOCUS`, `DTF_FOCUS`, `LAUNCH_MODE`) con preconfiguración automática de tema y héroe.
  - Selectores directos: `Tema Activo`, `Spotlight Hero`, `Historia Destacada`, `Temporada/Live Event`, toggle `Dream Engine` y switch protegido `Maintenance Mode` (doble confirmación).
  - Panel de **Experience Safety Guardrails** (4 checks en vivo: WhatsApp visible, Hero presente, ADN visual válido, Ofertas vigentes).
  - Botón primario **[Publicar Estado del Mundo]** → ejecuta `PATCH /api/v1/world` → registra `audit_logs` + crea `world_snapshot` + invalida `WorldCache`.
- **RBAC:** `SUPER_ADMIN`, `ADMIN`.

### Pantalla 03 · Experience, Scenes & Visual Genome (Modo Creativo)
- **Propósito:** editar Heroes, Historias (Story Graph), Escenas, Rarezas y tokens del Visual Genome sin romper ADR-018.
- **Controles:**
  - Tarjetas de los 5 Living Heroes con métrica de conversión (`hero_scores`) y botón **[Promocionar Hero]**.
  - Editor de **Visual Genome** con validador en tiempo real (`VisualGenomeValidator`): verifica regla `70/20/10`, máximo 2 fuentes (`Inter` + `Space Grotesk`) y duraciones `300–2500ms`.
  - Biblioteca de **Asset Reviews** (`Draft → Review → Approved → Published → Archived`) con vista del `prompt_audit` usado por IA.
- **RBAC:** `SUPER_ADMIN`, `ADMIN`.

### Pantalla 04 · Cintillo Inteligente & Promociones del Mes
- **Propósito:** administrar ofertas globales y reglas conductuales sin tocar HTML.
- **Controles:**
  - Editor de `monthly_offers`: Título, subtítulo, texto CTA, destino (`#configurator` / `#build-your-business`), vigencia (`starts_at` / `ends_at`), toggle `Activo`.
  - Selector de **Formato Visual (`PromotionType`)**: `Top Banner (cintillo)`, `Bug Esquina`, `Floating Card`, `Hero Callout`, `Modal`.
  - Vista previa en vivo del cintillo antes de publicar + tabla de `smart_promotions` (`IF web_interest >= 6 THEN Dominio Gratis`).
- **RBAC:** `SUPER_ADMIN`, `ADMIN`, `MARKETING`.

### Pantalla 05 · CMS Total, Portafolio & FAQs
- **Propósito:** garantizar que el 90%+ del contenido visible salga de base de datos con `content_revisions`.
- **Controles:**
  - Editor de `content_blocks` y `content_variants` (variantes por fuente: Instagram vs Google).
  - Gestor de `portfolio_projects`: subir imágenes, marcar `Destacado`, asignar peso de descubrimiento (`discovery_weight`) y etiquetar pieza secreta.
  - Gestor de `faqs` y `knowledge_base` (sincronizado automáticamente con `FaqMapScene` y `ADBA Assistant`).
  - Historial de revisiones (`content_revisions`) con botón **[Restaurar revisión]**.
- **RBAC:** `SUPER_ADMIN`, `ADMIN`, `MARKETING`, `PRODUCTION` (solo portafolio).

### Pantalla 06 · Commerce, WhatsApp Control & Leads
- **Propósito:** convertir conversaciones e intenciones en ventas cerradas.
- **Controles:**
  - **Bandeja WhatsApp Control** filtrada por estado: `Escaladas (Handoff)` · `Activas IA` · `Pendientes`.
  - Cada tarjeta muestra: Nombre, Interés detectado (`DTF UV · 50 Termos`), `Lead Score`, mensaje contextual y botón **[Tomar conversación]** (pausa la IA y registra acceso en `conversation_access_logs`).
  - **Pipeline CRM (`customer_pipeline`):** `VISITOR → LEAD → QUALIFIED → QUOTED → APPROVED → IN_PRODUCTION → DELIVERED → LOYAL_CUSTOMER`.
  - Lista de `quote_requests` con líneas de cotización (`quote_line_items`) y botón **[Aprobar y Enviar a Producción]**.
- **RBAC:** `SUPER_ADMIN`, `ADMIN`, `SALES`.

### Pantalla 07 · BOS Operations (Production Board de Imprenta & Web)
- **Propósito:** visibilidad total del taller y entregas.
- **Controles:**
  - Tablero Kanban de `production_jobs`: columnas `PENDING → DESIGN → APPROVED → PRINTING → FINISHING → DELIVERED`.
  - Tarjeta de orden: código (`ADBA-2641`), cliente, servicio, volumen, prioridad (`urgent/high/normal`), fecha compromiso, estado de archivo validado y botón de 1 clic **[Avanzar etapa →]**.
  - Filtro rápido por línea: `DTF UV`, `DTF Textil`, `Gran Formato`, `Branding`, `Web`.
- **RBAC:** `SUPER_ADMIN`, `ADMIN`, `PRODUCTION`.

### Pantalla 08 · SEO Control & Landing Factory (CDMX)
- **Propósito:** operar el crecimiento orgánico sin contenido basura.
- **Controles:**
  - Tabla de `seo_pages` activas (`/servicios/diseno-web-cdmx`, `/servicios/dtf-uv-cdmx`, etc.) con impresiones, clics, CTR, posición media y leads atribuidos.
  - Generador **[+ Generar Landing SEO]**: selecciona `Servicio` + `Ubicación (CDMX / Alcaldía)` + `Intención` → crea borrador con H1, Meta, FAQs y `Schema.org JSON-LD` (rate limit: `5 ops/min`).
  - Editor de `internal_link_rules` y vista previa del JSON-LD.
- **RBAC:** `SUPER_ADMIN`, `ADMIN`, `MARKETING`.

### Pantalla 09 · Social Control (Facebook & Instagram)
- **Propósito:** mantener redes alineadas al ADN visual y al Spotlight semanal con aprobación humana obligatoria.
- **Controles:**
  - Resumen de campaña generada automáticamente al cambiar el Spotlight (**1 Reel · 3 Posts · 1 Carrusel · 5 Historias**).
  - **Approval Queue:** cada pieza muestra plataforma (`IG/FB`), formato, copy, asset vinculado y flujo de botones **[Aprobar]** → **[Programar]** → **[Publicar]** (emitiendo `CAMPAIGN_SCHEDULED` / `CAMPAIGN_PUBLISHED`).
  - Calendario semanal visual + métricas por pieza (`social_content_metrics`).
- **RBAC:** `SUPER_ADMIN`, `ADMIN`, `MARKETING`.

### Pantalla 10 · IA, Event Bus, Command Bus, Auditoría & Lab
- **Propósito:** observabilidad total, pruebas controladas y trazabilidad legal/operativa.
- **Sub-vistas:**
  - **Agent Control:** estado de los 6 agentes (`Commerce`, `Web`, `Production`, `Social`, `SEO`, `Analytics`), memoria aprendida y botón de modo degradado (`Zero-AI Fallback`).
  - **Command Bus & World Rules:** consola para disparar comandos CQRS, editar `world_rules` JSON y revisar `experience_decisions`.
  - **Experience Package Tester:** simulador en vivo de `POST /api/v1/experience` mostrando los 9 bundles y pasos del pipeline.
  - **Audit Log & Deployments:** visor inmutable de `audit_logs` (`GET /api/v1/audit`), `deployments` y `incidents`.
- **RBAC:** `SUPER_ADMIN`, `ADMIN`.

---

## 4. Criterios de Aceptación UX (Definition of Done)
- Cualquier miembro del equipo puede cambiar el Cintillo del Mes o el Hero activo en **< 15 segundos** desde móvil o escritorio.
- Todo cambio crítico es reversible mediante `world_snapshots` en **1 clic**.
- El Control Center funciona incluso si los proveedores de IA externos están caídos (ADR-014).
