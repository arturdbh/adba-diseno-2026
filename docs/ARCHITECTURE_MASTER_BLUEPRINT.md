# ADBA EXPERIENCE OS — Master Architecture Blueprint

> **Principio rector:** *El frontend no contiene contenido; el frontend renderiza decisiones.*
> **Regla suprema:** *Todo cambio visual, promocional, narrativo, SEO o social debe poder operarse desde el backend y el Control Center sin tocar código, preservando siempre el ADN visual de ADBA.*

---

## 1. Jerarquía de Gobernanza

```text
WORLD DIRECTOR (World Modes: NORMAL | SALES | PORTFOLIO | WEB_FOCUS | DTF_FOCUS | LAUNCH_MODE)
│
├── EXPERIENCE DIRECTOR (Context, Theme, Story, Hero, SceneTree, Discovery, Dream)
├── COMMERCE DIRECTOR (Cintillo/Offers, Smart Promotions, Quotation Director)
├── SEO DIRECTOR (Programmatic CDMX Landing Factory, FAQ Engine, Schema.org)
├── SOCIAL DIRECTOR (Campaign Engine -> Approval Queue -> Facebook/Instagram)
├── ASSET DIRECTOR (Visual Genome DNA Lock + Prompt Builder + Async Pipeline)
├── ANALYTICS & LEARNING DIRECTOR (Visitor Intelligence, Mood Engine, Decision Scoring)
├── AGENT DIRECTOR (Commerce, Creative, Technical, Web, Curator + ADBA Assistant)
└── BOS DIRECTOR (CRM Pipeline, Orders, Print Studio Production Board, WhatsApp Handoff)
```

---

## 2. Los 7 Documentos / Pilares Cerrados en Código y SQL

| Pilar | Ubicación en el Repositorio | Estado |
|---|---|---|
| **Contratos Zod (SSoT)** | `src/contracts/{enums,domain,campaigns,events,runtime,commands,governance}.ts` | Implementado y compilado |
| **Event Store + Replay** | `src/lib/event-sourcing/event-store.ts` | Implementado (Snapshots + Projections) |
| **Event Bus Tipado** | `src/lib/event-bus/event-bus.ts` + `consumers/social-media-director.ts` | Implementado (24 eventos validados) |
| **CQRS Command Bus + Rules** | `src/lib/command-bus/command-bus.ts` + `src/lib/runtime/rule-engine.ts` | Implementado (16 comandos + reglas JSON) |
| **World State + Governance** | `src/lib/runtime/world-state-store.ts`, `governance.ts`, `/api/world-state` | Implementado (Snapshots + Rollback + 4 Safety Guardrails) |
| **Control Center Cockpit** | `/admin` (`src/components/ControlCenter.tsx`) | Implementado (8 módulos + 5 modos de cabina + Production Board) |
| **Esquema SQL Definitivo** | `supabase/migrations/001..004_*.sql` | Completo (4 migraciones, 16 dominios, ~85 tablas) |

---

## 3. Migraciones SQL (PostgreSQL / Supabase)

1. **`001_adba_experience_os.sql`** — Enums, `visual_genomes`, `themes`, `stories`, `visitors`, `visitor_memory`, `experience_sessions`, `generated_assets`, `portfolio_projects`, `discoveries`, `events`, `campaigns`, `social_posts`, `domain_events`.
2. **`002_adba_core_unified.sql`** — Content OS (`content_blocks`, `content_variants`, `faqs`, `testimonials`, `case_studies`, `modals`), SEO (`seo_clusters`, `seo_keywords`, `seo_pages`, `seo_metrics`, `internal_link_rules`), Promociones (`monthly_offers`, `smart_promotions`), Visitor Intelligence (`visitor_interest_scores`, `lead_scores`, `leads`, `whatsapp_events`, `visitor_journeys`, `visitor_checkpoints`, `visitor_actions`), Analytics & Learning (`experience_metrics`, `experience_patterns`, `hero_performance`, `interaction_heatmap`, `decision_results`), Event Sourcing (`event_streams`, `event_store`, `snapshots`, `projections`, `dead_letter_events`), System (`experience_world_state`, `world_snapshots`, `online_visitors`).
3. **`003_command_bus_rules_whatsapp_ai.sql`** — CQRS (`command_queue`, `command_history`), `experience_decisions`, `world_rules`, `rule_executions`, `discovery_unlocks`, `recommendations`, `experience_feed`, `seo_entities`, `social_content_queue`, `asset_collections`, `asset_tags`, `experience_health_metrics`, WhatsApp Intelligence (`whatsapp_conversations`, `whatsapp_messages`, `knowledge_base`, `service_knowledge`, `lead_qualification`, `lead_assignments`).
4. **`004_bos_governance_quotation.sql`** — Quotation Director (`quote_templates`, `quote_requests`, `quote_answers`, `quote_line_items`, `project_blueprints`, `assistant_sessions`), BOS (`customer_pipeline`, `orders`, `order_items`, `production_jobs`), Knowledge Graph & RAG (`knowledge_entities`, `knowledge_relationships`, `rag_documents`, `playbooks`, `trending_topics`, `platform_versions`, `vendors`), Governance (`inventory_registry`, `brand_genome_rules`, `hero_rotation_history`, `hero_scores`, `service_intelligence`, `promotion_slots`, `experience_dna`, `governance_rules`).
5. **`005_self_managed_loop_and_lab.sql`** — Self-Managed Runtime Loop (`experience_cycles`, `strategic_recommendations`, `opportunities`, `market_observations`, `platform_scorecards`, `assistant_memory`, `knowledge_revisions`) y Experience Lab (`experiments`, `experiment_results`, `ab_tests`).

---

## 3.5 Bounded Contexts, API Surface & 7-Step Experience Package Contract

- **Contrato maestro:** `src/contracts/experience-package.ts` (`BuildExperienceRequestSchema` → `FullExperiencePackageSchema`).
- **Endpoint Director:** `POST /api/director/build-experience` (`src/lib/director/build-experience-pipeline.ts`).
- **7 pasos determinísticos:**
  1. `Visitor Domain` (memoria, tipo de visitante, asignación A/B determinística)
  2. `Experience Director` (tema, héroe sin repetición, historia, mood, `SceneTree`)
  3. `Commerce Director` (oferta inteligente, calificación de lead, prefill contextual de WhatsApp)
  4. `SEO Director` (metadata dinámica CDMX y canonical)
  5. `Asset Director` (hero asset en caché y prompt bloqueado por `VisualGenome`)
  6. `World Director` (`WorldMode` global + `validateExperienceSafety`)
  7. `Experience Factory` (ensamblado y validación estricta Zod del `FullExperiencePackage`)
- **Bounded Contexts objetivo (`apps/` + `core/`):** `world`, `experience`, `content`, `seo`, `campaigns`, `commerce`, `social`, `visitors`, `analytics`, `assets`, `ai`, `events`.

## 3.6 Frontend Kernel & Experience Assembler

- **Kernel (`src/lib/frontend-kernel/kernel.ts`):** `MotionProfile` por tema/modo, `ExperienceCache` (TTL), `FrontendEventBus` local y política dinámica de orden de escenas (`Normal | Premium | Campaign | Story | Luxury`).
- **Assembler (`src/components/ExperienceAssembler.tsx`):** consume `ExperiencePackage` y ensambla dinámicamente desde `SceneRegistry` las escenas independientes (`Hero`, `Story/BuildYourBusiness`, `Services/Universes`, `Portfolio/Showcase`, `Commerce/Configurator`, `FAQ/Map` en `FaqMapScene.tsx`).

---

## 4. Plan Maestro de Despliegue (Regla de Oro de Producción)

Orden recomendado para salir a producción sin romper el posicionamiento ni las conversiones actuales:

- **Sprint 1 (Fase 0–1):** Aplicar migraciones `001–004` en Supabase, activar Auth en `/admin` y migrar textos/catálogo/WhatsApp real de ADBA.
- **Sprint 2 (Fase 2 + 4):** Conectar `WorldState`, `SmartOfferBar` y `LivingHero` contra PostgreSQL real.
- **Sprint 3 (Fase 5 + 3):** Activar `ADBA Assistant`, `Quotation Director`, `WhatsApp Intelligence` y `Visitor Intelligence` con persistencia real.
- **Sprint 4 (Fase 6):** Publicar clúster de landings programáticas SEO en CDMX (`/servicios/[slug]`) con Search Console.
- **Sprint 5 (Fase 7):** Conectar Meta Graph API en `Social Media Director` con Approval Queue humana.
- **Sprint 6–7 (Fase 8–13):** Activar generación asíncrona de assets en background, `Discovery/Dream Engine`, `Learning Director` y `BOS Production Board` conectado a pedidos reales.
