# Cómo continuar Nido en otro PC

## Dónde quedamos (24 nov 2026)

| Hecho | Archivo |
|---|---|
| Contexto de producto | [PRODUCT.md](../PRODUCT.md) |
| Arquitectura, navegación, UX y plan por fases | [docs/ARQUITECTURA.md](ARQUITECTURA.md) |
| Migración SQL del MVP con RLS, probada con 34 casos en Postgres embebido | [supabase/migrations/20261109000000_mvp.sql](../supabase/migrations/20261109000000_mvp.sql) |
| Dirección visual elegida: **Línea de metro** (contrato de diseño) | [.impeccable/surfaces/app-app-tabs-index-tsx.md](../.impeccable/surfaces/app-app-tabs-index-tsx.md) |
| Bocetos de la ronda de diseño (abrir en el navegador) | [.impeccable/mocks/decision/](../.impeccable/mocks/decision/) |
| Proyecto Expo SDK 58 con dependencias declaradas | [package.json](../package.json) |

**Fase 0 lista y probada (10 nov 2026):** los dos crearon cuenta en Expo Go, uno creó el hogar, el otro se unió con código y ambos ven sus líneas en Hoy.

**Migraciones aplicadas en Supabase** (se aplican a mano en *SQL Editor*; el proyecto no tiene la CLI vinculada):
- `20261109000000_mvp.sql`
- `20261110000000_ensure_profile.sql`: crea perfiles faltantes y hace que `create_household`/`join_household` garanticen el perfil.
- `20261113000000_deudas_fijos.sql`: deudas y gastos fijos.
- `20261118000000_importar_capturas.sql`: columnas `source` e `import_key` de `transactions`.
- `20261124000000_mantenimientos.sql`: fase 8, tabla `maintenance_plans` (aplicada el 24 nov 2026).

**Edge Functions desplegadas:** `leer-captura` (con `ANTHROPIC_API_KEY` en Secrets).

**Configuración de Supabase:** *Confirm email* desactivado mientras desarrollan.

Lo que contiene la fase 0:
- `src/lib/`: cliente de Supabase (AsyncStorage + refresco con AppState) y QueryClient.
- `src/ui/`: tokens "Línea de metro" claro/oscuro, primitivas (Text, Button, TextField, Screen, Avatar), metro (Station, Line, LinePlate, MetroDiagram, NidoMark), barra de navegación M3 y estados vacíos.
- `src/features/session` y `src/features/household`: sesión, auth, hogar, integrantes, invitaciones y color de línea.
- `src/app/`: `Stack.Protected` en el layout raíz → `(auth)` · `(onboarding)` · `(app)` con 5 pestañas y `hogar`.
- Nota SDK 58: las pestañas JS se importan desde `expo-router/js-tabs`, y la barra personalizada usa `emitter` + `navigateToTab`.

**Fase 1 (Tareas) lista y probada (10 nov 2026)** en los dos celulares, con sincronización en tiempo real:
- `src/lib/recurrence.ts`: subconjunto propio de RRULE (diaria, semanal por días, mensual, con intervalo), sin la librería `rrule`. `src/lib/dates.ts` y `useToday`.
- `src/features/tasks/`: `derive.ts` calcula el estado del día (atrasadas · hoy · próximas · sin fecha · hechas) a partir de la tarea y sus cumplimientos; API, hooks con completar/deshacer optimista y Realtime (`tasks` y `task_completions`).
- Pantallas: pestaña Tareas (filtro Mías/Compartidas/Todas, grupos, botón +), `tareas/nueva`, `tareas/[id]` (detalle e historial, archivar, borrar) y `tareas/[id]/editar`.
- Hoy: estaciones reales en la línea de cada integrante y en el tronco; tocar una estación la completa o la deshace.
- No requirió migración: el esquema, la RLS y Realtime ya estaban en la migración MVP.
- Criterio de listo: una tarea que completa uno aparece hecha en el celular del otro en segundos.

**Fase 2 (Hábitos) lista y probada (10 nov 2026):**
- `src/features/habits/stats.ts`: progreso del período (día, semana o mes), racha actual, récord, porcentaje y estado de cada día; todo calculado de `habit_logs`, nada guardado.
- Registro: un toque suma 1 (upsert de la fila del día); −1 resta y en 0 borra la fila. Solo el dueño registra (RLS).
- Línea circular de la semana (`HabitRing`): el anillo se llena con el progreso y sus 7 estaciones son lunes a domingo.
- Pantallas: pestaña Hábitos (mis hábitos, los que hoy no tocan y los compartidos de la pareja), `habitos/nuevo`, `habitos/[id]` (anillo, −1/+1, racha, récord, porcentajes, calendario mensual, registrar un día pasado) y `habitos/[id]/editar`.
- Hoy: la tarjeta Hábitos muestra los cumplidos del día y suma con un toque.
- Realtime sobre `habit_logs` (sin filtro: la tabla no tiene `household_id`; la RLS decide qué llega).
- No requirió migración.
- Criterio de listo: una semana de uso real muestra racha y porcentaje correctos.

**Fase 3 (Finanzas) lista y probada (10 nov 2026)**; el criterio de "un mes que cuadra" se confirma con el uso:
- `src/lib/money.ts`: formato COP propio (`$ 180.000`, `$ 1,3 M`, `$ 850 mil`) y lectura de lo que se escribe.
- `src/features/finance/summary.ts`: balance (libre = ingresos − gastos − ahorro), agrupación por día, por categoría y por mes, y progreso de metas (suma de aportes; nada guardado).
- Registro rápido `dinero/nuevo`: teclado numérico abierto, Gasto/Ingreso/Ahorro, categorías con ícono (sin elegir = "Otros"), fecha, Del hogar/Solo mío. Editar y borrar en `dinero/[id]` (borrar solo el autor).
- Pestaña Dinero: selector Hogar/Personal (`visibility`), mes navegable, balance y vistas Movimientos (por día, firmados con el color de quien registró) · Metas · Reportes (barras por categoría y columnas de 12 meses, una serie en azul del tronco; tocar una columna elige el mes).
- **Dinero disponible** (BalanceCard): cifra grande = lo que sobró de todos los meses anteriores (ingresos − gastos − ahorro, del mismo ámbito Hogar/Personal, desde el primer movimiento, sin saldo inicial) + el libre del mes. Se calcula con `useBalanceHistory` + `carryOver`; no hay migración. El ahorro a metas NO cuenta como disponible.
- Metas: `dinero/metas/nueva`, detalle con aportar/retirar e historial, editar, archivar y borrar.
- Hoy: la tarjeta El mes muestra lo gastado frente al mismo tramo del mes pasado y la meta principal.
- Realtime sobre `transactions`. No requirió migración.
- Pendiente para después: categorías propias del hogar (la tabla ya lo permite).
- Criterio de listo: un mes registrado cuadra con lo que gastaron de verdad.

**Fase 4 (Vehículos) lista y probada (10 nov 2026):**
- Sin fotos de vehículos (decisión del 10 nov 2026: no gastar almacenamiento). Las tablas `attachments` y el bucket `media` siguen en la base, sin uso.
- `src/features/vehicles/`: vehículos, historial con su movimiento vinculado (`transaction:transactions(...)`; si es personal de otra persona la RLS lo oculta y se muestra "Valor privado"), totales por vehículo y por tipo, y línea de kilometraje.
- Registrar usa la RPC `create_vehicle_expense`: el gasto queda una sola vez, en el vehículo y en Dinero (categoría Vehículos). Editar crea, actualiza o quita el gasto según el valor; borrar el registro borra también el gasto si es tuyo.
- Línea de kilometraje: últimos registros con km, la posición actual y el próximo aceite estimado (último aceite + 3.000 km moto / 5.000 km carro). La fase 8 lo vuelve configurable.
- Pantallas: pestaña Garaje (tarjetas con ícono, km, gasto del año y aceite estimado), `garaje/nuevo`, `garaje/[id]` (perfil, actualizar km, gasto por tipo, historial filtrable), `garaje/[id]/editar`, `garaje/registro/nuevo` y `garaje/registro/[id]`.
- Realtime sobre `vehicle_records` y cambios de `transactions`. No requirió migración.
- Criterio de listo: el cambio de aceite aparece en la moto y en Dinero una sola vez.

**Deudas por pagar y gastos fijos (13 nov 2026):**
- Migración `supabase/migrations/20261113000000_deudas_fijos.sql`: tablas `fixed_expenses`, `fixed_expense_payments`, `debts` y `debt_payments`; RLS con el patrón de dominio (`visibility` Hogar/Personal, como `transactions` y metas); categoría del sistema "Deudas" (gasto); RPCs `pay_fixed_expense` y `pay_debt`; las cuatro tablas en Realtime. Probada con 42 casos en PGlite (RLS, pago único por período, cascada, cuotas, saldo, permisos de `anon`).
- Pagar = RPC (security invoker): crea el gasto en `transactions` y el pago ligado, en una sola operación. `unique (fijo, period_on)` y `unique (deuda, period_on)` impiden pagar dos veces el mismo período. No hay DELETE directo de pagos: **deshacer = borrar el movimiento** en Dinero (`on delete cascade`).
- Gastos fijos: `pay_days` con 1 día (mensual) o 2 (quincenal, p. ej. 15 y 30). 29–31 en un mes corto cae el último día (`is_pay_date` en SQL y `payDateIn` en `schedule.ts`, iguales). `starts_on` evita que períodos anteriores salgan vencidos.
- Deudas: solo "lo que debemos" (decisión del 13 nov 2026). Pendiente = `opening_balance` (lo que faltaba al registrarla) − abonos; saldada = pendiente 0 (no se guarda). El abono guarda su valor (`debt_payments.amount`) para que el saldo no dependa de ver el movimiento; un trigger lo sincroniza si editan valor o fecha del movimiento. Editar "¿Cuánto falta hoy?" recalcula `opening_balance` (sirve para intereses o compras nuevas de la tarjeta). Cuota opcional (valor + día del mes) y fecha límite opcional. `pay_debt` rechaza abonos mayores al saldo.
- Lógica pura: `src/features/finance/schedule.ts` (fechas de pago) y `src/features/finance/bills.ts` (`fixedBoard`, `debtState`, `dueSoon`). Vencidos: fijos hasta 3 meses atrás; cuotas hasta 12.
- Pantallas: Dinero tiene Movimientos · **Pagos** · Metas · Reportes. Pagos muestra los fijos del mes como línea de estaciones (llena = pagado, anillo = pendiente, marca roja = vencido; el mes se navega), "Vencidos de antes", totales y las deudas (tarjeta con barra de avance en el color de su línea). Rutas: `dinero/pagar` (modal: valor editable y fecha; en deudas elige cuota o abono extra), `dinero/fijos/nuevo|[id]|[id]/editar`, `dinero/deudas/nueva|[id]|[id]/editar`.
- Hoy → "Se viene": fijos sin pagar y cuotas que vencen en ≤3 días o ya vencieron (en rojo).
- `SegmentedControl` ahora encoge el texto si no cabe (`adjustsFontSizeToFit`).
- Recordatorios de pagos (13 nov 2026, por probar): en Recordatorios → Pagos (hora 7/9/12/6 p. m., default 9 a. m.). Cada período sin pagar (`unpaidBetween` en `bills.ts`) da: aviso el día antes (opcional), **alarma a pantalla completa el día de pago** (`alarmBills`, con el módulo `nido-alarm`; en Expo Go llega como aviso normal) y un aviso diario los 3 días siguientes si sigue sin marcar. Al pagarlo se cancelan al reagendar. Lo de la pareja solo se cancela cuando el celular recibe el pago (app abierta), igual que las tareas.
- El botón de la alarma ahora dice "Ver en Nido" (sirve para tareas y pagos): requiere `npx expo prebuild -p android` y recompilar.

**Versión 1.3.0 (versionCode 4, 18 nov 2026):** APK `dist/nido-1.3.0.apk`.
- Importación de capturas del banco (abajo); lo importado queda "Del hogar" por defecto.
- Dinero → Pagos: en el mes actual y los siguientes salen todos los gastos fijos. Los períodos anteriores a "Cuenta desde" aparecen como "Sin marcar" (se pueden pagar, nunca cuentan como vencidos ni generan avisos).
- Fechas con calendario nativo: `DateField` (`src/ui/primitives/DateField.tsx`) reemplaza los chips de días en movimientos, pagos, vehículos, tareas, deudas, gastos fijos e importación.
- Color de línea: 11 colores (violeta, uva, cian, lima, café y grafito nuevos) y "Tu propio color" con barra de tonos (`HueSlider`). Se guarda como `hue-<0..359>` en `profiles.accent` y el brillo se ajusta a claro/oscuro (`hueColor` en `tokens.ts`). Avisa si el tono se parece al azul del tronco.

**Importar movimientos desde capturas del banco (18 nov 2026), activa en Supabase:**
- Dinero → Movimientos → "Importar captura del banco" (`dinero/importar`): eliges hasta 5 capturas (`expo-image-picker`, funciona en Expo Go), Nido las lee, muestras la lista para revisar y guardas en bloque. "Agregar captura" suma más sin perder lo corregido.
- Lectura: Edge Function `supabase/functions/leer-captura` con **Claude Haiku 5.5** (US$0,10 / 0,50 por millón de tokens; ~US$0,0004 por captura). La IA solo transcribe lo que ve (fecha, descripción, valor con su signo, color); la imagen no se guarda.
- Todo lo demás lo decide la app, sin IA, en `src/features/finance/import/parse.ts`: **`-$` = gasto, solo `$` = ingreso**; si el color (rojo/verde) contradice el signo, la fila sale "Revisar". Montos `14.480,00` → 14.480; fechas `15 NOV 2026`, `15/11/2026`, `Hoy`, `Ayer`, sin año (año actual o el anterior si quedaría en el futuro).
- Duplicados: cada movimiento leído tiene una huella (`fecha|tipo|valor|descripción`, con `#2` si se repite en la misma captura). Única por hogar y persona en la base (`ON CONFLICT DO NOTHING`), así que reimportar no duplica; en la revisión sale "Ya registrado". Si hay uno manual con el mismo día, tipo y valor, sale "¿Repetido?" y desmarcado. Dos capturas que se solapan no repiten movimientos.
- Categoría sugerida: la que usaste antes para esa misma descripción (últimos 6 meses) o palabras clave (D1, ARA, Éxito → Mercado; NOMI/NÓMINA → Salario; Terpel/EDS → Vehículos; Uber/DiDi → Transporte…). Por defecto lo importado queda "Solo mío".
- **Activación** (ya hecha; para otro proyecto de Supabase): (1) aplicar la migración; (2) crear la clave en console.anthropic.com, poner un límite de gasto mensual y guardarla en Supabase → Edge Functions → Secrets como `ANTHROPIC_API_KEY`; (3) Supabase → Edge Functions → Deploy a new function → nombre `leer-captura`, pegar `supabase/functions/leer-captura/index.ts`, con "Verify JWT" activado.
- Corregido de paso: `parseCOP("14.480,00")` daba 1.448.000 (ahora descarta los centavos con coma), y el formulario de movimiento tiene "Otra fecha…" (calendario nativo en Android) para fechas de más de 31 días.
- `supabase/functions` queda fuera de `tsc` y de ESLint (es código Deno).
- Pendiente: sugerir "marcar como pago" cuando la descripción coincida con una deuda o gasto fijo; "Compartir con Nido" desde la galería (requiere recompilar).
- La APK necesita `npx expo prebuild -p android` y recompilar por el módulo nativo de `expo-image-picker`.

**Versión 1.4.0 (versionCode 5, 24 nov 2026): web, mantenimientos y resumen anual.** APK `dist/nido-1.4.0.apk` (compilada el 24 nov).

**Nido en el navegador (fase 9, 24 nov 2026):**
- La misma app con `react-native-web`: login, Hoy, Tareas, Hábitos, Dinero y Garaje con datos en tiempo real. Probada con `expo export -p web` servida en local y sesión real (Hoy, Garaje, perfil del vehículo, resumen anual).
- Diseño por ancho (`WIDE_MIN = 600` en `tokens.ts`): en el celular, barra inferior; desde 600 px, riel lateral de Material 3 con el símbolo de Nido (`TabBar` + `tabBarPosition: 'left'`). El contenido queda en una columna centrada de máximo 720 px (`column` en `tokens.ts`, aplicado en `Screen` y en las pestañas).
- `Alert.alert` no hace nada en la web: se usa `@/lib/alert` (mismo API; en el navegador `window.confirm`/`window.alert`). **Usarlo siempre en vez del de `react-native`.**
- Recordatorios y alarmas son solo del celular: `useReminders.web.ts` no hace nada, el botón Recordatorios se oculta en Hogar y `configureForeground` no corre en web. `Screen` no usa la API de teclado en web.
- Archivos `.web.ts`: Metro los elige en el navegador; TypeScript revisa el `.ts` normal.
- Probar en el PC: `npm run web` (abre el navegador con el servidor de Expo).
- Publicar: `npm run build:web` genera `dist-web/` (SPA, `web.output: "single"`; no usa `dist/` porque `expo export` vacía la carpeta y ahí están las APK). Para subirla a EAS Hosting (gratis, con el `projectId` que ya existe): `npm run deploy:web` (pide `npx eas-cli@latest login` la primera vez) → da la URL `https://nido--….expo.app`. Las variables `EXPO_PUBLIC_…` se leen del `.env` al compilar. Otra opción: subir `dist-web/` a Netlify o Vercel con redirección de todo a `/index.html`.
- *Confirm email* sigue desactivado; si se activa, agregar la URL de la web en Supabase → Authentication → URL Configuration.

**Escritorio (24 nov 2026), solo web desde 1024 px:**
- Tres clases de ventana (`src/ui/layout.ts`): compacta < 600 (barra inferior), mediana 600–1023 (riel de 88 px) y expandida ≥ 1024 (`DESKTOP_MIN`).
- Expandida: **barra lateral fija** (`src/features/shell/Sidebar.tsx`, en `(app)/_layout`, así sigue visible en detalles y formularios): logotipo, botón **Nuevo** (menú con tarea, gasto, ingreso, hábito y gasto de vehículo, de `useQuickActions`), las cinco secciones con su tecla, "Resumen del año", la **leyenda de líneas** del hogar y el perfil (abre Hogar). La barra de pestañas no se dibuja.
- Atajos: `1`–`5` cambian de sección, `N` abre Nuevo, `Esc` lo cierra (no actúan mientras se escribe en un campo).
- Pantallas en columnas, pegadas a la barra y con tope `DESKTOP_MAX = 1240`: Hoy (diagrama y La casa a la izquierda; hábitos, el mes y Se viene a la derecha), Dinero (mes, balance, "En qué se va el mes" e importar a la izquierda; la vista elegida a la derecha), Garaje (tarjetas de a dos). Tareas y Hábitos quedan como lista legible de máximo 820 px.
- El FAB es extendido (ícono + texto) en escritorio; el de Hoy se oculta porque Nuevo está en la barra. Hover en filas, tarjetas y menú.
- `useWebChrome` pinta con la paleta lo que dibuja el navegador: selección de texto, anillo de foco con teclado, cursor de texto y barras de desplazamiento.
- El árbol de componentes es el mismo en todos los anchos: redimensionar la ventana no pierde la navegación.

**Inicio de sesión animado (24 nov 2026):**
- Entrar y Crear cuenta comparten el fondo `AuthBackdrop` (`src/features/session/AuthScene.tsx`), montado en `(auth)/_layout`, así el mapa queda quieto mientras cambia el formulario (transición de fundido).
- El mapa del hogar se dibuja: rieles tenues (como el splash), dos líneas llegan desde los bordes, cada estación se llena desde el centro cuando su línea pasa, se abre el transbordo y sale el tronco azul; después circulan dos trenes lentos en bucle. En Crear cuenta se suma "tu línea" (magenta) al tronco; al volver, se retira.
- Celular: el mapa ocupa la franja de arriba (36 % del alto, entre 220 y 340 px) y el formulario empieza debajo. Escritorio: mapa, logotipo, la frase "La casa de los dos, en una sola línea." y una leyenda a la izquierda; formulario de 400 px a la derecha con los botones debajo de los campos.
- El formulario entra escalonado (`enter` en AuthScene) y se sacude 6 px si la validación o el inicio de sesión fallan (`useShake`).
- Con "quitar animaciones": el mapa aparece completo, sin trenes ni sacudida.
- El Stack de auth usa un tema de navegación con fondo transparente; sin eso su contenedor tapa el mapa. `Screen` tiene `transparent` y `maxWidth`.
- Probado en la web (celular 375 px y escritorio). En la APK falta verlo (usa la misma técnica de Reanimated + SVG que el splash).

**Fase 8 · Mantenimientos (24 nov 2026), migración aplicada:**
- Migración `supabase/migrations/20261124000000_mantenimientos.sql`: tabla `maintenance_plans` (vehículo, tipo de registro, `every_km` y/o `every_months`, margen de aviso en km y días, punto de partida opcional `last_done_on`/`last_done_km`); `unique (vehicle_id, type)`; RLS heredada del vehículo (como `vehicle_records`); en Realtime. Aplicada en Supabase; la app la lee bien (probado desde la web).
- Decisión: la próxima fecha y el próximo km **no se guardan** (el plan de ARQUITECTURA proponía un trigger): se calculan en `src/features/vehicles/maintenance.ts` con el último registro de ese tipo; si no hay, con el punto de partida. Estados: ok · pronto (dentro del margen) · vencido · sin dato. Con km y meses vence lo que llegue primero.
- Plantillas: aceite (3.000 km moto / 5.000 carro), SOAT y tecnomecánica (12 meses), preventivo (6.000/10.000 km o 12 meses), llantas, frenos, batería (24 meses).
- Pantallas: perfil del vehículo → sección **Mantenimientos** (estado con punto de estación, "Faltan 250 km", "Vence en 12 días", botón Registrar que abre el registro con el tipo elegido), `garaje/plan/nuevo` y `garaje/plan/[id]` (editar y quitar). La tarjeta del garaje muestra el mantenimiento más cercano. El aceite estimado usa el intervalo del plan si existe.
- Hoy → "Se viene": mantenimientos en su margen de aviso o vencidos (reemplaza el estimado de aceite si hay plan de aceite).
- Avisos en el celular (Recordatorios → Vehículos, a la hora de los pagos): por fecha, al entrar al margen, la víspera y el día; por km, cada 3 días en fechas fijas mientras esté cerca o pasado (el celular no sabe cuándo se llega a un km).
- Lógica probada con un script aparte (estados, fechas de fin de mes, orden, avisos estables al reagendar).

**Fase 9 · Resumen del año y exportar (24 nov 2026):**
- Dinero → Reportes → "Resumen del año y exportar" (`dinero/anual`): Hogar/Personal, año navegable; ingresos, gastos, ahorro y libre con % frente al año anterior; tasa de ahorro, gasto promedio y mes de más gasto; columnas mes a mes con el detalle del mes tocado; categorías del año (y su cambio frente al anterior si hay datos); gasto por vehículo.
- Exportar CSV (`src/features/finance/annual.ts` → `transactionsCSV`): separador `;` y BOM UTF-8 para que Excel en español lo abra bien. En la web se descarga (`exportFile.web.ts`); en el celular abre Compartir con el texto (sin dependencias nativas nuevas).

**Teclado (10 nov 2026):** con el modo de borde a borde de Android (SDK 58) la ventana no se encoge con el teclado. `Screen` usa `KeyboardAvoidingView` con `padding` en ambas plataformas (descontando la barra superior) y desplaza el campo enfocado a la vista; `TextField` lo pide al enfocarse. Campos de texto propios: llamar `useRevealFocused()` en `onFocus`.

**Recordatorios locales (adelanto de la fase 7, 10 nov 2026), probados (llega el aviso de prueba):**
- Expo Go falla al crear el canal de Android (`NullPointerException` nativo en `setNotificationChannelAsync`). `ensureChannel` lo crea con lo mínimo y, si falla, usa el canal por defecto de Expo. Revisar con la APK que el canal "Recordatorios" sí se cree.
- Dependencia `expo-notifications` (~58.1.8). Los recordatorios locales funcionan en Expo Go; los push no (Android, desde SDK 53).
- `src/features/notifications/`: `plan.ts` (puro) decide qué avisar; `scheduler.ts` agenda/cancela solo lo de Nido (identificadores `nido-…`, con huella para no reagendar lo que no cambió); `useReminders.ts` reagenda al cambiar datos o volver a la app, y abre la tarea o el hábito al tocar el aviso.
- Tareas con hora (mías y compartidas, próximos 7 días, con anticipación de 0/10/30/60 min) y hábitos propios con `reminder_at` (diario o semanal según sus días). Máximo 60 agendados.
- Preferencias en el celular (AsyncStorage), pantalla `recordatorios` desde Hogar, con aviso de prueba. Al cerrar sesión se cancelan.
- Pendiente (con la APK): push "tu pareja completó…" = tokens + webhook de `task_completions` → Edge Function → Expo Push.

**Alarmas para prioridad alta (13 nov 2026), solo con la APK:**
- Módulo nativo local `modules/nido-alarm` (Kotlin, API clásica `ModuleDefinition`, autolinkeado desde `modules/`). En Expo Go no existe: `alarmsAvailable` es false y esas tareas llegan como recordatorio normal.
- Las tareas de prioridad Alta con hora (si `alarmHigh` está activo en Recordatorios) no se agendan con `expo-notifications`: `splitAlarms` las manda a `syncAlarms`, que deja en `AlarmManager.setAlarmClock` exactamente ese plan (guardado en SharedPreferences `nido_alarm`; se reagenda al reiniciar el celular).
- Al sonar: `AlarmService` (servicio en primer plano tipo `mediaPlayback`) reproduce en bucle el sonido de alarma del sistema por el volumen de alarma (lo sube a ≥70 % mientras suena y luego lo restaura), vibra en bucle y muestra `AlarmActivity` a pantalla completa sobre el bloqueo: Apagar · Posponer 10 min · Ver tarea (`nido://tareas/<id>`). Si nadie la apaga, para a los 10 min y deja "Alarma sin apagar".
- Pospuestas y la de prueba usan ids `snooze:…`; la sincronización no las borra. Si la tarea se completa, una pospuesta igual suena una vez más.
- Permisos en el manifiesto del módulo: `USE_EXACT_ALARM`, `USE_FULL_SCREEN_INTENT`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK`, etc. En Android 14+ la pantalla completa puede requerir activarla en Ajustes: la pantalla Recordatorios lo detecta y lleva al ajuste.
- Limitación: el celular solo agenda lo que ya recibió. Si la tarea se crea con la app de la otra persona cerrada, su alarma se agenda cuando abra Nido. Los push lo resolverían.
- Tras cambiar el módulo: `npx expo prebuild -p android` y compilar la APK.

**Fase 5 (Hoy completo + pulido) lista y probada en Expo Go (10 nov 2026); falta generar la APK:**
- Hoy: "Se viene" (tareas de los próximos 3 días, aceite a ≤300 km o vencido, metas con fecha en ≤30 días) y "La casa" (completados, movimientos y registros de vehículo de los últimos 2 días, firmados con el color de quien lo hizo). Lógica pura en `src/features/today/feed.ts`.
- Botón + de Hoy con menú: tarea, gasto, ingreso, hábito y gasto de vehículo (si hay vehículos). Atrás cierra el menú.
- Movimiento: pestañas con desplazamiento corto (`shift`, ninguno con "quitar animaciones"), esqueletos de carga (`Skeleton`, `SkeletonRows`) y conteo animado de totales (`useCountUp`).
- APK: `eas.json` con perfil `preview` (APK de distribución interna). Plugin de `expo-notifications` en `app.json` (ícono monocromo, color del tronco, canal `recordatorios`).

**Generar la APK en el PC (Android Studio, sin EAS) — forma principal:**
- Requisitos instalados: Android Studio (su Java `jbr`, JDK 25, funciona con Gradle 9.4.1), SDK, y **CMake 3.31.6** desde SDK Manager → SDK Tools → Show Package Details. No usar CMake 4.x.
- Windows: con el CMake 3.22.1 por defecto falla con `Filename longer than 260 characters` (ninja 1.10 no soporta rutas largas). CMake 3.31.6 trae ninja 1.12.1, que sí. `LongPathsEnabled` ya está en 1.
- `android/` se genera con `npx expo prebuild -p android` (está en `.gitignore`) y **se regenera desde cero**: no editarlo a mano. El plugin `plugins/withLocalAndroidBuild.js` (en `app.json`) aplica en cada prebuild:
  - `reactNativeArchitectures=arm64-v8a` (más rápido; los celulares actuales son arm64).
  - En Windows, `android/local.properties` con `sdk.dir` y `cmake.dir` (CMake 3.31.6), si existen.
- Después de cambiar íconos, `app.json` o dependencias nativas: `npx expo prebuild -p android` y volver a compilar.
- `expo-system-ui` instalado: sin él, la APK no sigue el modo oscuro del celular.
- Compilar (PowerShell): `$env:JAVA_HOME="C:\Program Files\Android\Android Studio\jbr"; cd android; .\gradlew.bat assembleRelease` → `android/app/build/outputs/apk/release/app-release.apk` (~40 MB). El `.env` se lee solo.
- La APK se firma con la clave de depuración: sirve para instalar en los dos celulares, no para Play Store.

**Inicio animado y carga (13 nov 2026):** el splash nativo muestra "NIDO" como rieles tenues (30 %); `src/ui/AnimatedSplash.tsx` arranca idéntico (160 dp, escala 4,5 px por unidad y mismo centro) y un tren recorre la ruta llenándola de color y abriendo cada transbordo. Si la app no está lista, la ruta se vacía y se vuelve a recorrer; siempre termina con el logo completo y se desvanece. Respeta "quitar animaciones". Geometría en `src/ui/metro/markGeometry.ts`. En Expo Go primero se ve la pantalla de carga de Expo Go (no se puede cambiar).

**Selector de hora:** `@react-native-community/datetimepicker` (incluido en Expo Go). `TimeField` abre el reloj nativo de Android; se usa en la hora de las tareas y en el recordatorio de los hábitos.

**Ícono y splash (logo E1, "Ruta con transbordos"):** "NIDO" escrito como una sola ruta de metro que cambia de color en cada transbordo (N naranja, I azul, D verde azulado, O magenta). El ícono es la N que sale de su estación hacia el primer transbordo. Se generan con `node scripts/generate-icons.mjs` (sin dependencias, misma geometría que `markGeometry.ts`) en `assets/`: ícono, adaptativo de Android (frente, fondo, monocromo), splash y favicon. En la app: `NidoMark` (símbolo) y `NidoWordmark` (logotipo, en el login), en `src/ui/metro/NidoMark.tsx`.

**Generar la APK con EAS (nube; alternativa, necesita la cuenta de Expo):** ojo, el `.env` no se sube; si faltan las variables en EAS la app abre con "Faltan EXPO_PUBLIC_SUPABASE_URL…".
1. `npx eas-cli@latest login`
2. `npx eas-cli@latest init` (vincula el proyecto; agrega `extra.eas.projectId` a `app.json`).
3. Variables de entorno en EAS (el `.env` no se sube): `npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_SUPABASE_URL --value <url> --visibility plaintext` y lo mismo para `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
4. `npx eas-cli@latest build -p android --profile preview` → enlace para descargar e instalar la APK en ambos celulares.

**Landing pública (25 nov 2026):** sitio estático aparte en `landing/` (Vite + GSAP, scroll como viaje en metro, página de privacidad). Detalles, comandos y variables en [docs/LANDING.md](LANDING.md). Para publicarla faltan las URL reales en `landing/.env` (web, APK, sitio, contacto) y confirmar que "Nido es gratis".

**Siguiente:** (1) publicar la web con `npm run deploy:web`; (2) compilar la APK 1.4.0; (3) publicar la landing con esas URL. Queda fuera del plan actual: QR (fase 6) y push de la pareja (tokens + webhook de `task_completions` → Edge Function → Expo Push).

> Si Metro dice `Unable to resolve` con un archivo que sí existe (pasa en Windows al crear varios archivos seguidos), reinicia con `npx expo start -c`.

**No verificado:** si la migración ya se aplicó en Supabase. Revisa en *Table Editor* si existen las tablas `households`, `tasks`, etc.

---

## Paso a paso en el PC nuevo

1. **Instala** Node.js 22 LTS, Git y Claude Code.
2. **Clona e instala:**

   ```bash
   git clone https://github.com/adraw-dev/nido.git
   ```

   ```bash
   cd nido && npm install
   ```

3. **Variables de entorno:** copia `.env.example` como `.env` y pega la *anon key*. Está en Supabase → *Project Settings → API*. La key no se sube al repo.
4. **Base de datos** (si no lo hiciste antes): en Supabase → *SQL Editor → New query*, pega el contenido de `supabase/migrations/20261109000000_mvp.sql` y dale *Run*.
5. **Correos de confirmación** (recomendado mientras desarrollan): en Supabase → *Authentication → Sign In / Providers → Email*, desactiva *Confirm email*. Si lo dejas activo, el enlace del correo apunta a localhost y no abre la app.
6. **Abre Claude Code** en la carpeta `nido` y pega el prompt de abajo.
7. Cuando Claude termine la fase 0, arranca el servidor tú mismo y escanea el QR con **Expo Go**. Celular y PC deben estar en la misma red Wi-Fi; en redes corporativas usa `--tunnel`.

   ```bash
   npx expo start
   ```

> **Si `npx expo install` falla con `self-signed certificate in certificate chain`:** es el proxy de la red. Pide a TI el certificado raíz y define `NODE_EXTRA_CA_CERTS=<ruta-al-certificado>`, o usa `EXPO_OFFLINE=1 npx expo install <paquetes>`.

---

## Prompt para pegar en Claude Code

```text
Vamos a continuar la app "Nido" (gestión del hogar en pareja: tareas, hábitos, finanzas y vehículos). Ya existe una propuesta aprobada; no la rediseñes, impleméntala.

Lee primero, en este orden:
1. PRODUCT.md: contexto del producto.
2. docs/ARQUITECTURA.md: estructura, modelo de datos, RLS, navegación y plan por fases.
3. supabase/migrations/20261109000000_mvp.sql: esquema real (tablas, RLS, RPCs create_household, join_household, create_vehicle_expense).
4. .impeccable/surfaces/app-app-tabs-index-tsx.md: contrato de diseño "Línea de metro" (colores, tipografía, estados de estación, movimiento firma). Toda la UI debe seguirlo.
5. AGENTS.md: reglas de Expo SDK 58. Consulta https://docs.expo.dev/llms.txt antes de usar APIs de Expo; no confíes en la memoria.

Hechos ya verificados:
- Expo SDK 58, React Native 0.88, Expo Router. Las rutas van en src/app/. El resto (features, ui, lib) va fuera de src/app.
- Auth en Expo Router SDK 58: Stack.Protected con guard={...} en el layout raíz (no Redirect).
- Fuentes: useFonts de @expo-google-fonts/schibsted-grotesk y @expo-google-fonts/roboto + expo-splash-screen (funciona en Expo Go).
- Tabs JS: import { Tabs } from 'expo-router' (vienen incluidas desde SDK 56).
- Supabase: URL y anon key en .env como EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_ANON_KEY. Sesión en AsyncStorage + react-native-url-polyfill.
- app.json está mínimo: complétalo (name "Nido", slug "nido", scheme "nido", userInterfaceStyle "automatic", experiments.typedRoutes, android.predictiveBackGestureEnabled true, íconos de ./assets).

Tarea: implementar la FASE 0 completa.
1. Configuración: tsconfig con alias @/* -> src/*, app.json completo, src/lib/supabase.ts (AsyncStorage, autoRefresh con AppState), src/lib/query.ts (TanStack Query).
2. Sistema de diseño en src/ui/:
   - tokens.ts: colores del contrato, claro y oscuro, colores de línea por persona y tronco compartido azul #3B5BDB.
   - Primitivas: Text, Button, TextField, Screen.
   - Componentes metro con react-native-svg + Reanimated: Line, Station (estados pendiente/hecha/atrasada/saltada), LinePlate.
   - Movimiento que respete "reducir animaciones" (useReducedMotion).
3. Sesión: provider con supabase.auth.onAuthStateChange. Layout raíz con Stack.Protected:
   - sin sesión -> (auth)
   - con sesión sin hogar -> (onboarding)
   - con hogar -> (app)
4. Pantallas:
   - (auth)/entrar y (auth)/crear-cuenta: email, contraseña y nombre (display_name en metadata).
   - (onboarding): crear hogar (rpc create_household) o unirse con código (rpc join_household).
   - (app)/(tabs): Hoy, Tareas, Hábitos, Dinero, Garaje. Hoy muestra el diagrama de líneas con los integrantes reales y un estado vacío bonito; las demás pestañas quedan como estado vacío.
   - (app)/hogar: integrantes, elegir mi color de línea (profiles.accent), generar código de invitación (insert en household_invites), copiarlo (expo-clipboard) y cerrar sesión.
5. Verifica con npm run typecheck y npx expo lint antes de decir que terminaste.

Criterio de listo: mi esposa y yo creamos cuenta desde nuestros celulares con Expo Go, uno crea el hogar, el otro se une con el código y ambos ven las dos líneas en Hoy.

Cómo trabajo:
- Si un comando falla por red, proxy, certificados o entorno, para y pregúntame antes de probar alternativas.
- El servidor de Expo lo arranco yo: dime cuándo está listo para probar.
- Responde en español.
- Usa la skill de diseño "impeccable" si está disponible.
```

---

## Fases siguientes (resumen; detalle en ARQUITECTURA.md §6)

| Fase | Qué |
|---|---|
| 1 | Tareas: CRUD, asignación, recurrencia RRULE, completar/deshacer, historial, realtime |
| 2 | Hábitos: registro diario, rachas, línea circular de la semana |
| 3 | Finanzas: movimientos, categorías, Hogar/Personal, metas, reportes |
| 4 | Vehículos: perfiles, historial, gasto vinculado (create_vehicle_expense), línea de kilometraje |
| 5 | Hoy completo + pulido de movimiento → **MVP en APK** |
| 6–9 | QR, notificaciones, mantenimientos programados, reportes y desktop |

Al empezar cada fase, pega en Claude Code: *"Lee docs/CONTINUAR.md y docs/ARQUITECTURA.md e implementa la fase N"*.
