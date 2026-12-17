# ADR-001 a ADR-012 — Decisiones Core de ADBA EXPERIENCE OS

## ADR-001 · Arquitectura Tecnológica Inicial
- **Patrón:** Modular Monolith Event-Driven (1 repositorio, límites estrictos por Bounded Context: `world`, `experience`, `content`, `seo`, `campaigns`, `commerce`, `social`, `visitors`, `analytics`, `assets`, `ai`, `events`).
- **Frontend:** Next.js (App Router, SSR/SSG/ISR), TypeScript, Tailwind CSS, Framer Motion / GSAP, Three.js ligero (R3F donde aporte valor sin degradar móvil).
- **Backend & Contratos:** Node.js + TypeScript + Zod (Single Source of Truth), PostgreSQL / Supabase, Redis Cache (4 niveles: World, Content, Asset, Experience), Supabase Storage / Cloudflare R2.

## ADR-002 · Modelo Operativo del Experience Director
- Jerarquía única: `World Director → Experience Director → Directores Especializados (SEO, Content, Asset, Social, Commerce, Analytics, BOS)`.
- Ningún director modifica directamente a otro ni invoca al frontend; toda comunicación ocurre por `Command Bus` o `Event Bus`.

## ADR-003 · Estrategia de Experiencia Pública
- Preservar siempre la estructura comercial reconocible de ADBA (`Hero`, `Servicios`, `Promoción`, `Portafolio`, `FAQ`, `Mapa`, `WhatsApp`, `Footer`) gobernada dinámicamente por el Director. Nunca convertir el sitio en un videojuego o interfaz confusa.

## ADR-004 · Filosofía de Experiencia (*Familiaridad + Sorpresa*)
- El visitante siempre sabe dónde está y qué vende ADBA (*"ADBA ayuda a construir negocios"*).
- Cada visita ofrece variación coherente (héroe, oferta, historia, pieza oculta). Ante cualquier conflicto entre efecto visual y conversión, **gana conversión**.

## ADR-005 · Gobernanza de Generación de Assets
- Flujo obligatorio: `Solicitud → Prompt Builder → Visual Genome → Generación Asíncrona → Validación → Aprobación → Caché/Publicación`. Ningún asset sin aprobación de ADN visual se publica en vivo.

## ADR-006 · WhatsApp Intelligence Framework
- Flujo: `Visitor Intelligence → Lead Scoring → Commerce Agent → Knowledge Base → Qualification Engine → Human Handoff → CRM`.
- El agente acelera el camino hacia un humano; nunca compromete precios definitivos ni fechas de taller sin supervisión.

## ADR-007 · Control Center UX Architecture
- Cabina de mando visual por widgets con modos operativos (`Dirección`, `Operador`, `Marketing`, `Producción`, `Creativo`, `SEO`). Toda acción crítica en `< 3` clics sin tocar código.

## ADR-008 · SEO Programmatic Factory
- Ensamblado dinámico de landings locales (`Servicio + Ubicación CDMX + Intención + Portafolio + FAQ + Schema.org JSON-LD`) evitando contenido duplicado vacío o keyword stuffing.

## ADR-009 · Experience Package Contract
- El frontend consume un único contrato (`ExperiencePackage` con sus 9 bundles: `world`, `visitor`, `experience`, `content`, `commerce`, `seo`, `social`, `assets`, `assistant`). Prohibido duplicar reglas comerciales o SEO en el cliente.

## ADR-010 · Visual Genome Specification
- ADN permanente: negro obsidiana `#050508`, grafito, acentos controlados (cian, púrpura, oro, naranja precisión), vidrio, metal, luz de estudio, movimiento cinematográfico suave. Prohibida estética gaming o caos neón.

## ADR-011 · Conversion First Architecture
- Métrica suprema: ingresos generados. Conversión primaria: WhatsApp Inteligente; secundaria: Cotización guiada; terciaria: Lead calificado. Nunca ocultar WhatsApp, CTA ni ofertas vigentes.

## ADR-012 · API Contract Specification (`/api/v1/*`)
- Versionado estricto `/api/v1/*`.
- Envelope único: `{ success: boolean, data: T | null, meta: object, errors: Array<{ code, message }> }`.
- Seguridad prevista: JWT + RBAC (`SUPER_ADMIN`, `ADMIN`, `MARKETING`, `PRODUCTION`, `SALES`, `VIEWER`) + Audit Log.
