# ADR-021
# Invisible Complexity (Complejidad Invisible)

## Estado
APROBADO — PRIORIDAD MÁXIMA EN INTERFAZ PÚBLICA Y PANEL

## Principio Rector
> **La complejidad debe existir en la arquitectura. Nunca en la interfaz.**

## Regla de Interfaz Pública
El cliente jamás debe ver vocabulario de ingeniería ni nombres de motores internos:
- **Prohibido en UI pública:** `Experience Director`, `World State`, `Visual Genome`, `Dream Engine`, `Discovery System`, `Commerce Director`, `Living System`, `Creator Edition`, `Director OS`, `Sesión #N`, `Objeto Inteligente`, `OS Profile`, `Lead Score`, `Programmatic SEO Factory`.
- **Reemplazar siempre por lenguaje de valor humano:** `Más Solicitado`, `Promoción Activa`, `Caso Destacado`, `Recomendado`, `Nuevo`, `Casos de Éxito`, `Soluciones`, `Calcula tu Inversión`, `¿Te ayudamos?`.

## Regla del Control Center (`/admin`)
El dueño del negocio no administra motores; administra **ventas, promociones, clientes, producción y redes**. Toda pantalla debe responder *"¿Qué necesito hacer ahora?"* en menos de 30 segundos. Herramientas técnicas de diagnóstico (Event Bus, Command Bus, ExperiencePackage JSON) quedan ocultas en una vista avanzada opcional.
