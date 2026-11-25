# Landing de Nido

**Construida en [`landing/`](../landing/)** (25 nov 2026). El prototipo de la ronda de diseño sigue en [docs/landing/prototipo.html](landing/prototipo.html) como referencia.

## Cómo se usa

| Qué | Comando (desde la raíz) |
|---|---|
| Instalar (la primera vez) | `npm --prefix landing install` |
| Desarrollar con recarga | `npm run landing` → http://localhost:5173 |
| Compilar | `npm run build:landing` → `landing/dist/` |
| Ver lo compilado | `npm --prefix landing run preview` → http://localhost:4173 |
| Regenerar la imagen para compartir | `npm --prefix landing run og` (usa Edge o Chrome sin interfaz) |

**Enlaces** (botones, imagen al compartir y contacto) en `landing/.env` (no se sube; copiar de `landing/.env.example`) o en las variables del hosting:

- `NIDO_APP_URL`: la web de la app ("Usar Nido" y los "Pruébalo en el navegador").
- `NIDO_APK_URL`: la APK ("Descargar para Android").
- `NIDO_SITE_URL`: la dirección de la landing (canonical y `og:image` absolutos).
- `NIDO_CONTACT_EMAIL`: pie de página y página de privacidad.

Si falta alguna, `vite build` avisa y deja un relleno (`#empieza` en los botones, `hola@ejemplo.com` en el contacto). **No publicar con rellenos.**

**Publicar**: Netlify, Vercel o Cloudflare Pages con directorio base `landing`, comando `npm run build` y salida `dist`, más las cuatro variables. Es un sitio estático de dos páginas (`/` y `/privacidad.html`); no necesita redirecciones.

## Cómo está hecho

- Vite 8 + GSAP 3 (ScrollTrigger), JS sin framework. Fuentes con `@fontsource` (subconjunto latino, servidas desde el propio sitio: sin Google Fonts ni cookies de terceros).
- `index.html` trae todo en su **estado final** (así se lee sin JS y con "reducir movimiento"). Cada capítulo es una escena en `landing/src/scenes/` que pone su estado inicial, anima y devuelve una limpieza; `main.js` las monta con `gsap.matchMedia`, que revierte todo si cambia la preferencia de movimiento.
- Hoy se fija solo desde 900 px; en celular se anima al pasar.
- El hero arranca oculto con la clase `preload` solo si hay animaciones, con un respaldo de 2,5 s por si el JS no llega.
- Navegación (encabezado, barra de progreso, riel de estaciones con `aria-current`) en `src/chrome.js`, sin GSAP.
- Ojo con GSAP: en timelines con `invalidateOnRefresh` usar `fromTo()`, no `from()` (al refrescar, `from()` toma el estado oculto como destino).
- `landing/` está fuera de `tsc` y del ESLint de la app (`tsconfig.json` y `eslint.config.js`).
- Se agregó una sección de **Preguntas** (costo, iPhone, privacidad, más de dos, sin internet) y la página **Privacidad**.

## Pendiente de confirmar

- "¿Cuánto cuesta? Nada. Nido es gratis.": confirmar que es así antes de publicar.
- Texto de privacidad: revisarlo; dice que borrar la cuenta se pide por correo (la app no tiene esa opción).

---

## Plan original

## Objetivo

Una página pública que explique Nido en un minuto de scroll y lleve a una sola acción: **Usar Nido** (la web en el navegador). Acción secundaria: **Descargar para Android** (APK).

Medida de éxito: clics en "Usar Nido" → cuentas creadas → hogares con dos integrantes.

## Idea central: el scroll es un viaje en metro

La landing usa la misma dirección "Línea de metro" de la app (contrato en `.impeccable/surfaces/app-app-tabs-index-tsx.md`), no una estética nueva:

- Una **línea de recorrido fija** a la izquierda (escritorio) o una barra de progreso arriba (celular). Cada capítulo es una estación; un tren avanza con el scroll y la estación se llena al pasar. Tocar una estación salta a ese capítulo.
- Cada capítulo tiene su color de línea: Hoy = tronco azul, Tareas = naranja, Hábitos = verde azulado, Dinero = ámbar, Garaje = verde, Empieza = magenta.
- La página termina en la **estación terminal "Tu casa"**, donde está el botón.

## Recorrido (capítulos)

| # | Capítulo | Mensaje | Animación (scroll) |
|---|---|---|---|
| 0 | **Inicio** | "La casa de los dos, en una sola línea." + botones | El logotipo NIDO se dibuja como la ruta del splash; en el mapa llegan dos líneas, se unen en el tronco azul y circulan trenes. Una línea punteada magenta "+ tú" invita a sumarse. |
| 1 | **El problema** | "Hoy la casa vive en cinco lugares": el chat, una nota, el Excel, la libreta del carro, la memoria de alguien | Las cinco etiquetas sueltas viajan con el scroll hasta quedar como estaciones de una sola línea. |
| 2 | **Hoy** (fijado) | Cada uno tiene su línea · lo compartido va al tronco · tocas una estación y se llena | Sección fijada: el celular muestra el diagrama; con el scroll se llenan las 7 estaciones, el color avanza y el contador sube "0 → 7 de 7 hechas". |
| 3 | **Tareas** | Lo que completa uno, el otro lo ve en segundos | Dos celulares: en uno se completa una tarea, un pulso viaja y aparece hecha en el otro con la firma. Lista: recurrentes, prioridad alta con alarma, recordatorios, mías y compartidas. |
| 4 | **Hábitos** | Tu semana es una línea circular | El anillo de la semana se llena con el scroll; la racha cuenta hasta 12 días. |
| 5 | **Dinero** | Cuánto entra, cuánto se va y quién lo registró | Rejilla (bento) que entra escalonada: balance con conteo, movimientos firmados por color, Pagos como línea de estaciones (pagado / pendiente / vencido), deuda con barra, captura del banco que se convierte en movimientos. |
| 6 | **Garaje** | "¿Cuándo toca el aceite?" sin buscar | Línea de kilometraje: la moto avanza con el scroll hacia la estación "Aceite 20.000 km" y el texto cuenta "faltan 250 km". Chips SOAT y tecnomecánica. |
| 7 | **Un registro, un lugar** | El cambio de aceite existe una sola vez · cada acción tiene autor · lo tuyo es tuyo | Una tarjeta de gasto se divide en dos destinos (Garaje y Dinero) unidos por la línea. |
| 8 | **Dónde** | Celular, navegador y escritorio (atajos 1–5 y N) | Tres dispositivos que entran escalonados. |
| 9 | **Empieza** | Crea el hogar, invita con un código, listo | Tres estaciones que se llenan y la terminal "Tu casa" con el botón grande. Pie con enlaces. |

## Botones (CTA)

- Encabezado fijo: "Usar Nido" siempre visible.
- Final de Hoy, Dinero y Garaje: enlace corto "Pruébalo en el navegador →" (mini CTA por capítulo).
- Terminal: botón grande "Usar Nido" + "Descargar para Android".
- Destinos: "Usar Nido" → URL de la web (EAS Hosting). "Descargar" → APK en GitHub Releases.

## Reglas de movimiento

- **GSAP + ScrollTrigger**. Scroll nativo, sin Lenis ni secuestro del scroll.
- Máximo **una sección fijada** (Hoy); en celular (< 900 px) no se fija: se anima al entrar.
- Duraciones: entradas 300–450 ms; las animaciones de scroll van atadas al scroll (`scrub`).
- Se pausan fuera de pantalla (`toggleActions: play pause resume pause`).
- **Reducir movimiento**: sin fijar, sin scrub ni trenes; todo aparece en su estado final. El HTML ya trae el estado final, así sin JS también se lee completo.
- Solo transform y opacity (y `stroke-dashoffset` en SVG).

## Sistema visual

- Paleta y tipos de la app: fondo #F6F7F7, tinta #15171A, tronco #3B5BDB, colores de línea; Schibsted Grotesk (títulos y placas) + Roboto (texto). Oscuro automático con `prefers-color-scheme`.
- Íconos SVG propios (sin emojis). Contraste ≥ 4.5:1. Objetivos táctiles ≥ 44 px.
- Datos de ejemplo sintéticos (Laura y Daniel). **Sin testimonios ni calificaciones inventadas**: no hay evidencia real todavía.
- La skill ui-ux-pro-max propuso patrón "Product Demo + Features" + "Scroll-Triggered Storytelling", motion 7/10 con escalonado `back.out(1.4)` en rejillas y checklist de entrega. Su paleta genérica (teal + naranja, Plus Jakarta) se descartó para respetar la identidad de Nido.

## Arquitectura recomendada

**Sitio estático aparte, en `landing/`**, no dentro de la app Expo:

- La app web es una SPA de react-native-web: cargar todo ese paquete para una landing la hace lenta y mala para SEO, y GSAP con el DOM de RN-web es frágil.
- `landing/`: HTML + CSS + JS con GSAP instalado por npm y Vite para compilar. Queda fuera de `tsc` y ESLint de la app (como `supabase/functions`).
- Hosting: Netlify, Vercel o Cloudflare Pages (gratis). Ideal: dominio propio con la landing en la raíz y la app en `app.` (o la URL `nido--….expo.app`).

## Fases

1. **Contenido y diseño**: aprobar recorrido y textos sobre el prototipo.
2. **Construir `landing/`**: Vite + GSAP, componentes por capítulo, metas (título, descripción, Open Graph con imagen del mapa), favicon de `assets/`.
3. **Pulido**: reducir movimiento, 375 / 768 / 1024 / 1440 px, Lighthouse ≥ 90, foco con teclado.
4. **Publicar**: hosting + dominio; enlazar a la web y al APK.
5. **Medir** (opcional): analítica sin cookies (Plausible o Cloudflare Web Analytics) para clics en los CTA.

## Antes de abrir Nido al público

La landing invita a desconocidos, y hoy Nido está configurado para dos personas:

- **Publicar la web** (`npm run deploy:web`): sin eso el botón principal no tiene destino.
- **Activar *Confirm email*** en Supabase y poner la URL de la web en Authentication → URL Configuration.
- **APK firmada con clave propia**: hoy se firma con la de depuración. Si se reparte así, después no se podrá actualizar encima con una firmada de verdad. Crear la clave de release antes de publicarla.
- **Costo de importar capturas**: cada lectura usa la clave de Anthropic. Mantener el límite de gasto mensual y considerar un límite de capturas por hogar.
- Página de **privacidad**: hecha en `landing/privacidad.html`; falta revisarla.
