# ADR-013 a ADR-017 — Infraestructura, Agentes, Seguridad y Continuidad

---

# ADR-013 · Event Bus & Event Sourcing Specification
## Estado: APROBADO
## Decisión
- Todos los hechos relevantes del dominio se persisten de forma inmutable en `event_store` (PostgreSQL) agrupados por `stream_id` (`visitor-{id}`, `campaign-{id}`, `world-1`) con control de concurrencia optimista (`expectedVersion === currentVersion`).
- Política de **Snapshots**: cada `100` eventos por agregado (o > 1 MB) se guarda un snapshot en `snapshots` para que `ReplayEngine` reconstruya proyecciones en milisegundos.
- Todo evento publicado en el `EventBus` pasa primero por validación Zod (`validateDomainEvent`).
- Fallos en consumidores asíncronos se reintentan con backoff exponencial (máx. 3 intentos) y posteriormente se envían a `dead_letter_events` con alerta al Control Center.
- Los eventos nunca se editan ni eliminan; correcciones se modelan como nuevos eventos compensatorios.

---

# ADR-014 · Agent Runtime & Provider-Agnostic AI Specification
## Estado: APROBADO
## Decisión
- La capa de IA se abstrae tras una interfaz única `AgentProvider` (`generateReply`, `classifyIntent`, `extractQuoteFields`), permitiendo intercambiar OpenAI, Gemini, Claude o modelos locales sin modificar el `AgentDirector` ni el frontend.
- **Modo Degradado Obligatorio (Zero-AI Fallback):** si el proveedor externo falla, excede timeout (`> 4s`) o agota cuota, el `AgentRuntime` responde determinísticamente usando `ADBA_KNOWLEDGE_BASE` + `QuotationDirector` + `WhatsAppIntelligence` sin interrumpir ventas.
- **Guardrails de Agente:**
  - Un solo especialista responde por turno (`Commerce`, `Creative`, `Technical`, `Web`, `Curator`).
  - Límite de tokens y rate-limit por `visitorId`/`sessionId`.
  - Toda promesa de precio lleva etiqueta explícita de *"estimado preliminar"*.
  - Cualquier `leadScore >= 75` o solicitud de llamada dispara el comando `ESCALATE_HOT_LEAD` y activa `LEAD_ESCALATION_REQUIRED`.

---

# ADR-015 · Deployment, Boot Sequence, Caching & Infrastructure Specification
## Estado: APROBADO
## Decisión
- **Boot Sequence determinístico (`src/lib/runtime/boot-sequence.ts`):**
  `SYSTEM_START → WORLD_LOAD → EVENT_STORE_LOAD → DIRECTOR_LOAD → AGENTS_LOAD → CAMPAIGNS_LOAD → SEO_LOAD → ASSET_LOAD → READY`.
  El sistema jamás arranca vacío; siempre carga un `WorldState` válido y precalienta las cachés.
- **Estrategia de Caché en 4 Capas:**
  1. `WorldCache` (TTL 60s, invalidación inmediata en `PATCH /api/v1/world`)
  2. `ContentCache` (TTL 300s para FAQs, bloques y blueprints)
  3. `AssetCache` (TTL 3600s + CDN inmutable para imágenes/videos en R2/Supabase Storage)
  4. `ExperienceCache` (TTL 180–300s por sesión/contexto)
- **Topología de Despliegue:**
  - Frontend + Edge/API ligera: **Vercel** (preview URLs automáticas por PR, ISR para SEO CDMX).
  - Base de datos + Auth + Storage: **Supabase PostgreSQL** (connection pooling vía Supavisor).
  - Workers asíncronos (Asset Pipeline, Social Scheduler, Daily Runtime Cycle): **Vercel Queues / Cron o Railway Worker**.

---

# ADR-016 · Security, RBAC, Privacy & Audit Architecture
## Estado: APROBADO
## Decisión
- **Autenticación & Autorización:** Supabase Auth / JWT con refresh rotation y RBAC estricto en `/admin` y mutaciones `/api/v1/*` (`SUPER_ADMIN`, `ADMIN`, `MARKETING`, `PRODUCTION`, `SALES`, `VIEWER`).
- **Privacidad de Visitantes:** `VisitorMemory` y `BehaviorProfile` almacenan señales de interés anónimas por `visitorId` (UUID); ningún dato PII (nombre, teléfono, correo) se persiste hasta consentimiento explícito del visitante en WhatsApp, Cotizador o Cita.
- **Protección de Endpoints:** validación estricta Zod en 100% de payloads, sanitización de entradas, cabeceras CSP + HSTS, rate limiting en `/api/v1/assistant/chat` y `/api/v1/quotes`.
- **Auditoría Completa:** toda mutación de `world_state`, `monthly_offers`, `social_posts` o `governance_rules` registra `user_id`, `timestamp`, `world_snapshot` y evento inmutable en `event_store`.

---

# ADR-017 · Backup, World Snapshot Rollback & Disaster Recovery Plan
## Estado: APROBADO
## Decisión
- **Rollback Instantáneo de Experiencia (RTO < 10s):** cada modificación en `experience_world_state` crea un registro en `world_snapshots`. Desde el Control Center (`/admin`) o `POST /api/world-state` (`action: "rollback"`) se revierte el sitio completo a cualquier snapshot previo en un clic.
- **Respaldos de Base de Datos:**
  - Point-in-Time Recovery (PITR) continuo + snapshots diarios automáticos en Supabase PostgreSQL con retención mínima de 30 días.
  - Export semanal cifrado de `event_store`, `leads`, `orders` y `portfolio_projects` hacia almacenamiento externo (R2/S3).
- **Objetivos de Continuidad:**
  - **RPO (Recovery Point Objective):** ≤ 15 minutos (PITR).
  - **RTO (Recovery Time Objective):** ≤ 30 minutos para infraestructura completa; `< 10 segundos` para rollback visual/comercial vía `world_snapshots`.
- **Modo Mantenimiento Seguro:** `world_state.maintenance_mode = true` sirve una vista mínima de alta disponibilidad con botón directo de WhatsApp para nunca perder leads durante incidentes.
