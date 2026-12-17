# ADBA CITY MASTERPLAN
## Constitución Oficial del Ecosistema Digital (`adbadiseno.com`)

> **Misión Rectora:**
> *ADBA es una ciudad digital donde cada camino ayuda a transformar una idea en un negocio más visible, profesional y rentable.*

---

## 1. Mapa Completo de la Ciudad

### 🏛️ La Capital (`adbadiseno.com`)
- **Misión:** Inspirar, diagnosticar, orientar y dirigir. No intenta vender los 7 servicios al mismo tiempo.
- **Puertas de entrada (Dos Caminos):**
  - **Camino Experiencia:** *"Quiero visualizar mi negocio"* (Constructor Teatral + Barra de Transformación).
  - **Camino Rápido:** *"Ya sé qué necesito · Ir directo"* (2 clics al Estado o WhatsApp).
- **Espacios permanentes:** Hero con Dos Caminos · Hoy en ADBA (Mural Central) · Mapa de la Ciudad · Tu Idea Cobra Vida · Historias Destacadas · Accesos directos a los 7 Servicios Reales · Diagnóstico · FAQ y Ubicación en Col. Obrera, CDMX.

### 🌐 Los 8 Estados Especializados (1 Plataforma Compartida · Subdominios vía `middleware.ts`)

| Estado | Subdominio | Concepto | Especialidad | Emoción Central |
| :--- | :--- | :--- | :--- | :--- |
| **Digital** | `web.adbadiseno.com` | La Ciudad que nunca duerme | Clientes (5 Paquetes Web MX + SEO + Soporte PC) | *"Mi negocio funciona aunque no esté conectado."* |
| **Marca** | `marca.adbadiseno.com` | La Sala de Identidad | Credibilidad (Logo vectorial, Manual Pantone, Tarjetas, Redes) | *"Mi negocio puede verse serio."* |
| **UV** | `uv.adbadiseno.com` | La Galería de la Recordación | Recordación (DTF UV 3D en termos, vasos, tazas, curpiel, plumas, USBs) | *"Mi marca puede estar en todas partes."* |
| **Textil** | `textil.adbadiseno.com` | El Vestidor de la Marca | Identidad (Playeras, sudaderas, gorras DTF Textil · metro o maquila) | *"Mi equipo representa mejor mi negocio."* |
| **Print** | `print.adbadiseno.com` | La Avenida de la Visibilidad | Visibilidad (Lonas 13oz/18oz, vinil adhesivo/microperforado, Roll-Up, tabloides) | *"Es imposible no verme."* |
| **Kits** | `kits.adbadiseno.com` | El Centro de Soluciones | Soluciones completas por giro con 10% ahorro integral | *"Ya sé por dónde empezar."* |
| **Historias** | `historias.adbadiseno.com` | Museo de Transformaciones | Prueba social (`Antes → Proceso → Resultado`) | *"Si ellos pudieron, yo también."* |
| **Asesor** | `asesor.adbadiseno.com` | Centro de Orientación | Dirección (Diagnóstico 5s + Plan + WhatsApp) | *"Ahora entiendo qué necesito."* |

### 🌿 Las 3 Plazas dentro de la Capital
- `/ideas` — **Plaza de las Ideas** (Inspiración y evolución por giro)
- `/transformaciones` — **Plaza de Transformaciones** (`Antes → Después`)
- `/crecimiento` — **Plaza del Crecimiento** (Diagnóstico y Rutas)

### 🗿 Los 4 Monumentos Permanentes
1. **Constructor de Negocios** (`#top`)
2. **Muro de Transformaciones** (`#showcase` / `/estados/historias`)
3. **Asesor de Proyectos** (`AdbaAssistant` + `/estados/asesor`)
4. **Kits de Crecimiento** (`/estados/kits`)

### 🧭 Las 5 Rutas de Destino
1. **Quiero abrir mi negocio** (`Capital → Marca → Impresión → UV → Web`)
2. **Quiero conseguir más clientes** (`Capital → Web → Historias → Asesor`)
3. **Quiero verme más profesional** (`Capital → Marca → Textil → UV`)
4. **Quiero promocionar mi negocio** (`Capital → UV → Print → Textil`)
5. **Quiero vender por internet** (`Capital → Web → Kits → Asesor`)

---

## 2. Las 10 Leyes Urbanas Inmutables

1. **Nunca más de 3 clics:** Desde cualquier punto de la ciudad se llega a WhatsApp (`55 8393 8608`), cotización, Asesor o cualquier Estado en ≤ 3 clics.
2. **Cada Estado tiene personalidad propia:** Paleta, Hero, demostración visual, emoción y narrativa reconocibles en < 2 segundos.
3. **La Capital orienta; los Estados convierten:** La Capital inspira y diagnostica; la venta profunda ocurre en cada Estado.
4. **El visitante nunca se pierde:** El **Mapa de la Ciudad** está accesible en 1 clic desde la barra superior en toda la ciudad indicando dónde estás.
5. **La ciudad cambia diariamente sin perder estructura:** Rotan Historia del Día, Transformación del Día, Proyecto del Día y Ruta Semanal; nunca cambian identidad, mapa ni jerarquía.
6. **Toda imagen cumple una misión:** Inspirar, demostrar, explicar o convertir. Nunca productos falsos ni rellenos.
7. **Cada visitante construye algo:** El cuaderno **Mi Proyecto ADBA** convierte la visita en un plan tangible con celebración elegante al completarse.
8. **La ciudad recompensa la curiosidad:** Volver después de días revela nuevas historias, transformaciones y temporadas reales (cero aleatoriedad ruidosa).
9. **Los Estados son especialistas:** Cada Estado domina un solo resultado de negocio.
10. **Todo se conecta al núcleo:** Hero, Mi Proyecto, Estados, Asesor y WhatsApp alimentan un solo **Control Center** (`/admin`), Knowledge Center, CRM y Event Store.

---

## 3. Sistema de Actividad Autónoma (`Activity Director`)

- **Pulso Diario (`00:00` · `/api/v1/city/pulse`):** Actualiza de forma determinista el Pulso Global de la semana, el Clima Narrativo del día (*Día Emprendedor*, *Día Digital*, *Día Marca*, *Día Visibilidad*), la actividad local de cada Estado, la Historia del Día por Estado, la Transformación del Día y el Proyecto del Día.
- **Promotion Package en 2 Capas:** `Oferta Global (World State) + Oferta Local del Estado`.
- **Regla de Honestidad:** Prohibido inventar visitantes, noticias o actividad falsa.

---

## 4. Sistema de Memoria, Privacidad y Gobierno

- **ADBA recuerda proyectos, no personas:** Almacenamiento local (`localStorage`), Pasaporte ligero opcional (nombre de proyecto) y **Derecho al Olvido** en 1 clic.
- **Un solo Gobierno Central:** 1 repositorio Next.js, 1 base de datos Supabase/PostgreSQL, 1 Control Center (`/admin`), 1 Knowledge Center y 7 servicios reales de **ADBA ad** en *José T. Cuellar 79A Local H, Col. Obrera, CDMX · WhatsApp 55 8393 8608*.
