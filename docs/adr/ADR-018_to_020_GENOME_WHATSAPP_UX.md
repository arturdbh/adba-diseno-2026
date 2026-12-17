# ADR-018 a ADR-020 — Visual Genome, WhatsApp AI & Control Center UX

---

# ADR-018 · Visual Genome Technical Specification
## Estado: APROBADO
## Objetivo
Traducir la identidad visual permanente de ADBA (ADR-010) a tokens verificables por máquina (`VisualGenomeEngine`) y reglas de validación de assets IA para que el frontend y el Asset Pipeline compartan una única definición técnica.

## Token System (Nivel 1 — Permanente)
- **Superficies Obsidiana:** `--adba-base: #050508`, `--adba-surface: #0c0e14` (modulado por hora del día: `#10141f` mañana, `#0c0e14` tarde, `#08090e` noche).
- **Tipografía:** `Space Grotesk` (títulos / display) + `Inter` (lectura técnica y microcopy).
- **Materiales de Firma:** `obsidian_glass` (`blur(18-24px)`, borde `rgba(255,255,255,0.08)`), `studio_light_beams`, `floating_smart_objects`, `precision_hairline_borders`.

## Token System (Nivel 2 — 5 Ediciones de Temporada)
| Edición | Acento Primario | Acento Secundario | Movimiento | Iluminación |
|---|---|---|---|---|
| `black` | `#e2e8f0` (Plata) | `#38bdf8` | `cinematic` | `studio` |
| `creator` | `#22d3ee` (Cian) | `#a855f7` (Púrpura) | `cinematic` | `studio` |
| `industrial` | `#f97316` (Naranja) | `#cbd5e1` | `energetic` | `studio` |
| `luxury` | `#eab308` (Oro) | `#d97706` (Bronce) | `elegant` | `soft` |
| `neon` | `#06b6d4` (Cian) | `#ec4899` (Magenta) | `energetic` | `neon` |

## Reglas Técnicas de Validación de Assets IA
- Todo asset generado debe pasar por `PromptBuilderEngine` con `negativePrompt` fijo bloqueando fondos blancos genéricos, marcas de agua, estética gaming/cartoon y texto incrustado.
- Resolución mínima `16:9` para Hero (`>= 1280×720`), `4:5` o `1:1` para Social Posts, `9:16` para Reels/Historias.
- Ningún asset entra a producción sin estado `approved` en `asset_reviews`.

---

# ADR-019 · WhatsApp AI Integration Strategy
## Estado: APROBADO
## Objetivo
Definir la integración progresiva de WhatsApp Cloud API (Meta) + `ADBA Assistant` + `Commerce Agent` sin perder confiabilidad comercial ni depender 100% de un LLM externo.

## Arquitectura por Fases
1. **Fase A (Activa ahora):** WhatsApp Intelligence Prefill (`buildSmartWhatsAppMessage`) + `ADBA Assistant` web con Knowledge Base local, Pre-validador de archivos de arte, Cotizador guiado y comando `ESCALATE_HOT_LEAD`.
2. **Fase B (WhatsApp Cloud API Webhook):** `POST /api/v1/whatsapp/webhook` recibe mensajes entrantes, persiste en `whatsapp_conversations` + `whatsapp_messages`, consulta `knowledge_base` + `rag_documents` y devuelve respuesta en `< 3s`.
3. **Fase C (Human Handoff Bidireccional):** Cuando `leadScore >= 75`, el visitante pide hablar con un asesor o el agente detecta cotización especial/urgente, se emite `LEAD_ESCALATION_REQUIRED`, el agente pasa a modo silencioso (`paused_for_human`) y el asesor toma el hilo desde **Control Center → WhatsApp Control**.

## Reglas de Seguridad y Negocio
- Acceso restringido a roles `SALES`, `ADMIN`, `SUPER_ADMIN` con registro obligatorio en `conversation_access_logs`.
- Rate limiting de `20 mensajes/minuto` por sesión.
- Prohibido confirmar precios definitivos o fechas de taller sin revisión humana de archivo y disponibilidad en `production_jobs`.

---

# ADR-020 · Control Center Detailed UX Architecture
## Estado: APROBADO
## Objetivo
Especificar la ergonomía, arquitectura de información y flujos de `< 3` clics de la cabina de mando **ADBA Control Center** (`/admin`).

## Principios UX de Cabina
- **Sin menús burocráticos:** organizado en 9 controles operativos (`World`, `Cintillo/Ofertas`, `Social`, `Intelligence`, `SEO`, `Agents/DNA`, `Command Bus/Rules`, `BOS Producción & WA`, `Experience Package & Runtime Loop`).
- **5 Modos de Cabina (Role Presets):** cambiar entre `Dirección`, `Operador`, `Marketing`, `Producción` y `SEO` enfoca inmediatamente los widgets prioritarios para ese perfil.
- **Feedback Instantáneo + Rollback Seguro:** toda publicación de `world_state` genera un `world_snapshot` visible en la barra lateral izquierda con botón de restauración en 1 clic (`RTO < 10s`).
- **Política Multi-Aprobación (ADR-016):** acciones destructivas (archivar campaña activa, eliminar landing SEO o revocar usuarios) requieren confirmación explícita y soft-delete (`active = false`), jamás `DELETE` físico.
- **Observabilidad Directa:** desde el propio Control Center se prueban `POST /api/v1/experience` / `POST /api/director/build-experience`, el `Event Bus`, `command_history`, `Experience Safety Guardrails` y las recomendaciones diarias del `Runtime Loop`.
