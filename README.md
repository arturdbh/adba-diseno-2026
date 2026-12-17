# ADBA EXPERIENCE OS · Living Experience Platform

Plataforma comercial viva en **Next.js 15 + TypeScript + Zod + Tailwind CSS + Framer Motion**, construida sobre **Event Sourcing + World State + Content OS + Programmatic SEO Factory + ADBA Control Center**.

## Rutas de la Plataforma

- `/` — **Experiencia Viva**: Smart Offer Cintillo (controlado desde backend), Living Hero con Objetos Inteligentes (3 etapas), Narrativa en 5 capítulos, **Build Your Business**, Universe Selector + Explorador Inmersivo, Showcase Engine + Before/After Viewer, Product Configurator, Orquestador IA y **Director OS** en vivo.
- `/admin` — **ADBA Control Center**: gestión de `experience_world_state` con snapshots y rollback instantáneo, editor de Cintillo / Oferta del Mes (`banner`, `bug`, `floating`), Social Media Director (1 Reel + 3 Posts + 1 Carrusel + 5 Historias), Analytics & Visitor Mood Engine, directorio SEO CDMX Factory y Prompt Builder Engine.
- `/api/world-state` — API `GET` / `PATCH` / `POST` (rollback) respaldada por Zod para controlar el estado global sin tocar código.
- `/api/director/build-experience` — Endpoint `POST` del **7-Step Build Experience Pipeline** que entrega el contrato canónico `FullExperiencePackage` validado por Zod (`src/contracts/experience-package.ts`).
- `/servicios/[slug]` — **Programmatic SEO Factory (CDMX)**:
  - `/servicios/diseno-web-cdmx`
  - `/servicios/dtf-uv-cdmx`
  - `/servicios/dtf-uv-termos`
  - `/servicios/dtf-textil-cdmx`
  - `/servicios/lonas-publicitarias-cdmx`
  - `/servicios/branding-cdmx`

## Infraestructura & SQL

- `src/contracts/` — Schemas Zod (`enums`, `domain`, `campaigns`, `events`, `runtime`, `commands`).
- `src/lib/event-bus/` — Event Bus tipado + consumidor `SocialMediaDirector`.
- `src/lib/command-bus/` — CQRS Command Bus (`SELECT_THEME`, `SHOW_WEB_OFFER`, `TRIGGER_DREAM_EVENT`, `ESCALATE_HOT_LEAD`, etc.).
- `src/lib/event-sourcing/` — `EventStore`, `EventStoreValidator`, política de `Snapshots`, `ReplayEngine` y `VisitorProjection`.
- `src/lib/runtime/` — `DecisionRuntime` (`0.35 / 0.30 / 0.20 / 0.10 / 0.05`), `SceneRuntime`, `CommerceRuntime`, `RuleEngine` (`world_rules`), `WhatsAppIntelligence` + `KnowledgeBase` + `LeadQualification`, `VisitorMoodEngine`, `PromptBuilderEngine`, `SeoFactory` y `WorldStateStore`.
- `src/components/AdbaAssistant.tsx` — Módulo omnipresente (Chat IA con Knowledge Base, WhatsApp Inteligente contextual, Pre-validador de Diseño y Solicitud de Llamada).
- `supabase/migrations/` — `001_adba_experience_os.sql`, `002_adba_core_unified.sql` y `003_command_bus_rules_whatsapp_ai.sql`.

## Ejecutar localmente

```powershell
npm.cmd install
npm.cmd run dev
```
