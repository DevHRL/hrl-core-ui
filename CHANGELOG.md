# Registro de cambios

Formato: qué cambió y por qué. Las versiones siguen el criterio semántico —
quitar o renombrar una prop es un cambio mayor, porque rompe a quien ya la usa.

## 2.9.0 — 26/12/2026

**Paleta de la institución.** `AppShell institutionalPalette` pone la marca del sistema como primera
opción de «Paleta de colores» y como punto de partida: la ve quien no eligió otra y a ella vuelve
«Restablecer». Hasta ahora la marca de una institución y la personalización eran dos ajustes sueltos, y
«Verde agua» significaba a la vez «la de siempre» y «la de la institución».

- `{ swatch, label?, description?, base? }`. Con `base` (una de `PALETTES`) usa esa paleta entera, con su
  modo oscuro y su alto contraste. Sin `base`, el sistema pone sus colores en su propia hoja sobre
  `data-paleta-hrl="institucional"`.
- `<html>` lleva `data-institucional-hrl="si"` mientras rige, para lo que solo va con la marca.
- `usePreferences`, `readPreferences` y `applyPreferences` aceptan `{ institutional }`; se exportan
  `INSTITUTIONAL` y `preferenceDefaults`.
- «Verde agua» guardado antes de tener marca no cuenta como elección: pasa a la institucional.

Sin `institutionalPalette` no cambia nada.

## 2.8.0 — 22/12/2026

**Rango con tope y dos meses en `DatePicker`.** `maxDays` limita cuántos días puede abarcar un rango:
elegido el primer día, los que quedan fuera se bloquean, y los atajos que se pasan no salen. `months={2}`
muestra dos meses a la vez (en el teléfono sigue siendo uno). Para consultas que no deben pedir periodos
largos, como el registro de una API.

`customRange` añade el atajo «Personalizado»: el calendario solo sale al elegirlo. Con él, el campo muestra solo el nombre del atajo
(«Ayer»); las fechas salen en un rango personalizado.

**Gráfico despejado.** `<SeriesBars clean>`: tres líneas guía, cuatro etiquetas en el eje, sin cifra
sobre las barras y guía punteada en la columna apuntada.

Sin esas props no cambia nada.

## 2.7.0 — 20/12/2026

**Buscador del menú lateral.** `AppShell navSearch` pone un campo encima de los módulos que los filtra
mientras se escribe: por su nombre, su grupo y sus `keywords` (nuevo campo opcional de `navItems`),
cada palabra por separado y sin tildes, como la búsqueda global. Con treinta módulos en grupos plegados
había que recordar en cuál estaba cada uno.

- Mientras se busca, los grupos plegados que tienen coincidencias se abren solos; al borrar vuelven
  como estaban. Intro abre el primero, flecha abajo baja a la lista y las flechas la recorren (arriba del
  primero vuelve al campo), Esc borra lo escrito. Al elegir un módulo, la búsqueda se borra.
- Sin coincidencias lo dice, y con `commands` ofrece «Buscar en todo el sistema» (la búsqueda global).
  Cuántos coinciden se anuncia a los lectores de pantalla.
- Plegado, en lugar del campo queda una lupa que despliega el menú con el foco en el buscador. En el
  cajón del teléfono el campo va entero.
- `filterNavItems(navItems, texto)` exportado. La búsqueda global también lee las `keywords` de cada
  módulo.
- **Catálogo**: historia `Layout / AppShell / Con buscador del menú`.

Sin `navSearch` no cambia nada. Sin cambios de props existentes.

## 2.6.1 — 18/12/2026

Cifras de un tablero que se deformaban en un celular. En «Aplicación completa», a 412 px, las cuatro
`StatCard` medían 83 px cada una y sus textos se partían letra por letra («Lis/ta/s», «En trá/mite»).

- **`Grid` con `columns`**: el número pasa a ser un **máximo**. Mientras cada columna mida al menos
  `min` (160 px por defecto con `columns`) son esas; si no caben, un número par se reparte a la mitad y
  uno impar pasa a una columna: cuatro cifras quedan 4 en la PC, 2 × 2 en un celular y 1 en uno muy
  angosto. Sigue al ancho de la rejilla, no al de la ventana. Antes eran columnas fijas a cualquier
  ancho.
- **`StatCard`**: la etiqueta y la nota parten una palabra solo si sola no cabe, y con guion
  (`overflow-wrap: break-word` y `hyphens: auto`, en vez de `anywhere`). En la densidad compacta, con
  menos de 150 px de contenido, la etiqueta va arriba y la cifra debajo, a la izquierda.
- **Catálogo**: historia `Primitivos / StatCard / En contenedores angostos` (la misma fila a 960, 380 y
  280 px).

Quien sobrescriba `.hrl-stat__label` o `.hrl-stat__note` con `overflow-wrap: anywhere` en su propia hoja
(el Sistema de Reporte Estadístico lo hace desde 1.11.0) debe quitarlo para recibir el arreglo.

Sin cambios de props.

## 2.6.0 — 18/12/2026

**Paletas de color elegibles.** La personalización trae «Paleta de colores», con nueve, todas
verdes: Verde agua (la de siempre, y la de quien no elige), Esmeralda, Trébol, Bosque, Pino, Salvia,
Lima, Oliva y Musgo. Cada una tiene su claro, su oscuro y sus dos altos contrastes.

- **`palette`** en `usePreferences` (`PALETTES`), que escribe `data-paleta-hrl` en `<html>`, y
  **`PalettePicker`**, el selector. `AppShell` lo incluye con `preferencesKey`; no hay que hacer nada.
- Los colores de cada paleta están en `tokens.json` (`palettes`) y `npm run tokens` escribe sus
  reglas. `npm run contrast` las revisa en los cuatro modos, y ahora corre dentro de `verificar`.
- **`--primary-soft`**, el tinte de la marca. Antes se usaba `--success-soft` para los dos, porque
  marca y éxito eran el mismo verde: con una marca de otro tono (Oliva, Lima), el avatar,
  la insignia del menú, la fila elegida y el rango de fechas decían «salió bien» sin motivo.
- **Corregido**: `.hrl-accion` y el aro de carga llevaban un verde escrito a mano (`#00a76f`). Ahora
  siguen a la marca; en Verde agua el botón de ver de las tablas se ve un poco más oscuro.
- **`--serie-1`** sigue a la marca también en oscuro y en alto contraste (antes se quedaba con el tono
  claro). Un gráfico de una sola serie usa `--serie-1`, no `--primary`.

**El teléfono.** Lo que salió de recorrer Estadística entera en 360 px, en horizontal y con el texto
al 150 %. Salvo `mobile="cards"`, todo llega sin cambiar nada en la aplicación.

- **«Atrás» cierra lo que está abierto** (`useBackClose`): diálogos, cajones, hojas, menús, la
  búsqueda y el menú lateral, en pantallas táctiles o de menos de 900 px. Antes cambiaba la pantalla
  de detrás y la capa seguía puesta. La dirección no cambia, y cerrar con la X no cuesta después un
  toque de más.
- **`DataTable mobile="cards"`**: en el teléfono, cada fila es una ficha (nombre, acción y los datos
  uno debajo de otro), con el orden en una lista. Para tablas de registros; cada columna puede decir
  `mobile: 'title' | 'actions' | 'hidden'`.
- **Una tabla que no cabe** deja su primera columna a la vista en el teléfono, difumina el borde
  mientras queda algo al costado y, en cualquier ancho, se puede enfocar y desplazar con el teclado.
- **Zona de 40 px para el dedo** en el enlace de una tabla, el botón de ordenar, las opciones
  segmentadas, las pestañas y «ver contraseña», sin cambiar cómo se ven.
- **16 px en los campos pequeños** (`CompactSelect`, `NumberCell`, `EditableCell`) en pantallas
  táctiles: con menos, el iPhone acerca la página al tocarlos.
- **En horizontal**, la barra de arriba va en una fila y se va con la página, y las pestañas al pie
  ocupan una línea: de 181 px a 45 fijos, de los 360 que hay.
- **Las pestañas al pie** ya no cortan el nombre con el texto al 150 %, y uno largo toma más sitio.
- **Corregido**: la vista activa de la barra (`TabsPill`) quedaba cortada por la izquierda.

## 2.5.0 — 17/12/2026

**Componentes que faltaban, pensados también para el teléfono.** Lo pendiente de la revisión de
patrones (designmotionhq, impeccable, ui-ux-pro-max). Nada se quita ni se renombra; todo lo nuevo
es opcional.

- **`Button` `holdToConfirm`**: la acción ocurre solo si se mantiene pulsado (1,2 s, o los ms que se
  pidan), con el ratón, el dedo o Espacio/Intro. Un relleno muestra cuánto falta; soltar antes no
  hace nada y deja la pista «Mantenga pulsado para confirmar». En el teléfono no abre el menú del
  toque largo. Con movimiento reducido, el relleno aparece sin barrido.
- **Formularios**: `DatePicker` (fecha o rango, con atajos y teclado), `Combobox` (lista con
  buscador), `PasswordStrength`, `FileDrop` (elegir o soltar; no sube nada) e `Input checking`
  (comprobando contra el servidor). El calendario y la lista se abren colgando del campo y, en el
  teléfono, como hoja desde abajo.
- **Tablas**: `selectable` en `DataTable` (casillas por fila y para la vista) con `BulkBar` para lo
  elegido; `sticky` en la primera columna; `EditableCell` para corregir en el sitio. `PaginatedTable`
  pasa lo demás a `DataTable`.
- **`FilterChips`**, **`Accordion`**, **`Columns`/`Column`** (doce columnas por ancho del
  contenedor), **`ToastStack`** y `EmptyState action`.
- **`DropdownMenu`**: rótulos de grupo (`{ heading }`), búsqueda por la inicial e Inicio/Fin. Ahora
  enfoca bien con ítems deshabilitados en medio (antes contaba también los deshabilitados).
- **Gráficos**: `StackedBars` y `SeriesBars` se recorren con el teclado; la columna con el foco
  muestra su lectura, como con el ratón.
- **`AppShell`**: `commands` activa la búsqueda global (`CommandPalette`, Ctrl+K, recientes) y
  `mobileTabs` pone pestañas al pie por debajo de 900 px. La personalización trae buscador.
- **El hover solo donde hay ratón**: las 51 reglas `:hover` sueltas de `tokens.css` van dentro de
  `@media (hover: hover)`. En una pantalla táctil, un toque ya no deja un botón «encendido».

Historias nuevas: `Primitivos/Formularios nuevos`, `Datos/Tablas nuevas` y `Composición/Novedades`
(mantener pulsado, acordeón, doce columnas, avisos apilados, vacío con acción, menú con grupos,
búsqueda global y el shell en el teléfono).

## 2.4.0 — 17/12/2026

**Accesibilidad y respuesta a la persona.** Lo que señalaron a la vez las revisiones con las guías
de impeccable y ui-ux-pro-max. Nada se quita ni se renombra.

- **`Button` `blockedReason`**: un botón que no se puede pulsar dice por qué. Sigue en el orden de
  tabulación (`aria-disabled`, no `disabled`), no ejecuta su `onClick` ni envía el formulario, el
  lector de pantalla lee el motivo (`aria-describedby`) y con el puntero o el foco sale en una
  burbuja. Se ve igual de apagado que uno deshabilitado. `disabled` y `loading` mandan sobre él.
- **`Toast`**: botón para cerrarlo; se detiene mientras el puntero está encima o el foco dentro y, al
  salir, sigue con el tiempo que le quedaba (WCAG 2.2.1); Esc lo cierra; `action` opcional
  (`{ label, onClick }`) para una sola acción como «Deshacer». El texto largo se parte en líneas
  (máximo 560 px). La duración por omisión sigue en 3600 ms.
- **`DataTable`**:
  - `stickyHeader` ('auto' por omisión): con más de 10 filas la cabecera se fija y la tabla se
    desplaza dentro de su caja (hasta el 70 % de la ventana), que se puede enfocar con Tab. Una
    tabla paginada (10 por página) no cambia. `false` lo apaga.
  - El orden tiene tres estados: el tercer clic vuelve al orden original. `nextSort` devuelve
    `{ key: null, dir: null }` y `sortRows` ya lo trataba como «sin orden».
  - Las cifras ya eran de ancho fijo (`tabular-nums` en `.hrl-table td`): sin cambios.
- **`Input`**: `success` (texto con ✓ y borde verde; el error manda), `readOnly` (borde punteado,
  sin relleno) y `id` (el del control). Deshabilitado ahora se ve gris: antes era igual a uno
  habilitado. Con el dedo (`pointer: coarse`), el texto de un campo no baja de 16 px, para que
  Safari de iPhone no acerque la página al enfocarlo.
- **`ErrorSummary`** (nuevo), con `focusField(id)` y `focusFirstInvalid(root)`: el resumen de
  errores arriba de un formulario, que lleva a cada campo. Toma el foco al aparecer y con cada
  `focusKey` nuevo (el contador de intentos de envío); si la lista se achica mientras la persona
  corrige, no se lo quita al campo.
- **Tokens**: escala de capas `--z-sticky`, `--z-shell`, `--z-bar`, `--z-drawer`, `--z-skip`,
  `--z-dialog`, `--z-menu`, `--z-tip` y `--z-toast`, con los mismos valores que ya tenía cada
  componente (ahora los usan); `--text-control-touch` (1rem).
- `touch-action: manipulation` en lo que se pulsa: en un teléfono, el primer toque responde sin
  esperar a ver si era un doble toque para acercar.

Historias nuevas: `Button/BloqueadoConMotivo`, `Toast/ConAccion` y `MensajeLargo`,
`DataTable/CabeceraFija`, `Input/Estados` y `ErrorSummary`.

Para quien usa el kit: una tabla larga sin paginar ahora se desplaza dentro de su caja. Si una
pantalla necesita la tabla entera en la página (para imprimirla, por ejemplo), `stickyHeader={false}`.
Quien leía `sort.key` para algo más que ordenar debe aceptar `null` tras el tercer clic.

## 2.3.1 — 17/12/2026

**El ingreso, más oscuro y con sombra verde suave.** Ajuste de 2.3.0, revisado con Estadística.

- Toda la fachada se oscurece un poco (negro al 15 %): la tarjeta resalta y la foto queda de fondo.
- La sombra del difuminado de abajo pasa de verde de marca a un verde casi negro (55 % de
  `--brand-deep` con negro), de transparente a 40 % y 62 % en el borde. El desenfoque y la máscara
  no cambian.
- Token nuevo `--foto-sombra` (`#000000`), igual en claro y en oscuro: el negro con que se oscurece
  una fotografía. `--scrim` no sirve para eso, porque es translúcido y cambia con el tema.
- `dist/preset.js` recupera `track-bg` en claro y en oscuro: el token se agregó en 2.1.4 pero esa
  versión no reconstruyó `dist`.

Sin cambios de props.

## 2.3.0 — 17/12/2026

**La fachada del ingreso se difumina desde abajo.** Pedido por Estadística, igual que el ingreso de
Citas: la mitad baja de la foto se oscurece en verde (`--brand-deep`) y se desenfoca (`blur(5px)`)
poco a poco, con una máscara de degradado que no deja borde recto; la de arriba queda nítida. La
tarjeta va encima, sin desenfocar.

- `LoginScreen` y `ChangePasswordScreen`, con cualquier fachada (`backdrop` auto o una hora). Con
  `backdrop="none"` no hay difuminado: el fondo lo pone quien usa la pantalla.
- Una página que pone la fachada por su cuenta con las clases `hrl-login--*` (como el portal
  público de Certificaciones) también lo recibe.
- `.hrl-login__tarjeta` pasa a `position: relative` con `z-index: 1`.

Cambia el aspecto sin cambiar props: versión menor.

## 2.2.0 — 14/12/2026

**El regreso va junto al título.** Pedido por Estadística en el Sistema de Reporte Estadístico: una
vista de detalle (un reporte abierto desde la bandeja) llevaba su «Volver a la bandeja» dentro de
una tarjeta, que quedaba casi vacía.

- `PageHeader` y `AppShell` aceptan `back` `{ label, onClick }`: un botón de icono con flecha a la
  izquierda del título, centrado con él. `label` es su nombre accesible. La ruta (`breadcrumbs`)
  sigue diciendo de dónde se viene.
- Icono nuevo: `sh-arrow-left`, de relleno, espejo de `sh-arrow-right`.

Prop nueva, sin cambios en las que había: versión menor.

## 2.1.6 — 12/12/2026

Corrige el perfil al pie del menú (`AppShell`), visto en el Sistema de Reporte Estadístico: en
algunas cuentas no se podía cerrar la sesión.

- Con `accountItems`, un cargo largo empujaba el botón de cerrar sesión fuera del menú. La regla que
  dejaba encoger el perfil buscaba `aria-haspopup` en el `span` de `DropdownMenu`, y desde
  1.11.0-redesign.9 ese atributo va en el botón. Ahora el perfil va en una caja propia
  (`hrl-cuenta-caja`).
- En un teléfono, el menú mide `100dvh`: con `100vh` su pie quedaba detrás de la barra del navegador.
- El nombre y el cargo parten en varias líneas (hasta seis) en lugar de cortarse con «…».
- Con `accountItems` y el menú desplegado, el perfil ya no abre un tooltip: tapaba el menú.

Sin cambios de props.

## 2.1.5 — 09/12/2026

Corrige 2.1.3: **`TabsPill` vuelve a medir cada pestaña según su nombre.** Con todas del mismo
ancho, cuando no cabían (los nueve consolidados del Sistema de Reporte Estadístico) las columnas
se encogían a 112 px y los nombres largos se montaban sobre la pestaña vecina. Se conservan el resto
de 2.1.3: la activa no se encoge al pasarle el puntero y no hay fundido al cambiar de pestaña.

Sin cambios de props.

## 2.1.4 — 09/12/2026

Corrige 2.1.3: el token `--track-bg` no quedó definido. Se había escrito a mano en `tokens.css`, y
`npm run tokens` regenera ese bloque desde `tokens.json`, así que lo borró antes de publicar: el
`SegmentedControl` seguía con `--muted`. Ahora vive en `tokens.json` (claro `#e2e6ea`, oscuro
`#273038`) y llega también a `preset`.

## 2.1.3 — 09/12/2026

Pestañas de la barra y selector segmentado, pedidos por Estadística al revisar Monitoreo Indicadores
en el Sistema de Reporte Estadístico.

- **`TabsPill` (las vistas de la barra)**:
  - La pestaña activa ya no se encoge al pasarle el puntero. En la densidad compacta, la regla de
    `:hover` le devolvía el relleno de las demás (12 px en vez de 16 px).
  - Sin fundido del fondo al cambiar de pestaña: durante unos 150 ms la anterior y la nueva se
    veían medio activas a la vez, con el texto blanco sobre un verde a medias.
  - Todas las pestañas miden lo mismo (el ancho de la más larga, mínimo 112 px) y llevan el texto
    centrado: antes cada una medía según su nombre.
- **`SegmentedControl`**: la pista usa el token nuevo `--track-bg` (claro `#e2e6ea`, oscuro
  `#273038`). Con `--muted`, casi el fondo de la página, el control se perdía en él.

Sin cambios de props.

## 2.1.2 — 01/12/2026

Dos componentes que se apretaban en una tarjeta angosta. Los encontró un recorrido por el Sistema de
Reporte Estadístico en la densidad compacta, donde el mosaico pone tres tarjetas por fila; en 2.0.0
iban de a dos y no se notaba.

- **`Alert` con `action`**: el texto conserva 14rem de lectura. Si no cabe junto a la acción, la
  acción baja a su propia línea, a la derecha. Antes el cuerpo era `flex: 1` (base 0) en una fila
  sin salto: en una tarjeta de un tercio de fila el texto quedaba en 109 px, una palabra por línea,
  junto al botón. El aviso lleva ahora las clases `hrl-alerta`, `hrl-alerta__cuerpo` y
  `hrl-alerta__accion` (la acción va envuelta en su `div`); `.hrl-aviso`, `.hrl-aviso-info` y
  `.hrl-error` no cambian, porque también se usan solas.
- **`Ranking`**: la cifra no se parte («4,192 kg» dejaba la unidad en otra línea); lo que se
  acomoda es el nombre.
- **Catálogo**: historias `Primitivos / Alert / Con acción angosta` y `Charts / Ranking angosto`.

Sin cambios de props.

## 2.1.1 — 30/11/2026

Corrige `StatCard` con `trend` en la densidad compacta.

- **El fallo**: en una tarjeta de un cuarto de fila (unos 285 px, el Inicio de un área en el Sistema
  de Reporte Estadístico), la cifra y sus barras ocupaban la columna de la derecha entera. La
  etiqueta quedaba en 0 px y, como parte palabras (`overflow-wrap: anywhere`), se escribía una
  letra por línea; el ⓘ se montaba sobre la cifra. En la cómoda no pasaba.
- **Ahora**: con `trend`, la cifra y sus barras van debajo de la etiqueta, a todo el ancho, como en
  la cómoda. Solo una tarjeta de 520 px o más las pone a la derecha de la etiqueta.
- **Para cualquier `StatCard` compacta**: la columna de la etiqueta conserva un mínimo
  (`min(6rem, 40%)`), así que una cifra ancha nunca la deja en cero.
- **Catálogo**: historia `Primitivos / StatCard / Con tendencia`, cuatro por fila y una ancha. No
  existía ninguna con `trend`, y por eso el fallo no se vio al publicar 2.1.0.

Sin cambios de props ni de clases.

## 2.1.0 — 30/11/2026

Densidad compacta, la de siempre. Las pantallas muestran más datos en una sola vista sin apretar
la lectura: rellenos, separaciones, alto de controles y de filas bajan medio escalón, las esquinas
se acortan y lo que cabe va lado a lado. Cambia el aspecto de cada sistema sin tocar su código; no
se quitó ni se renombró nada, y quien prefiera el aspecto de 2.0.0 lo recupera con una preferencia.

**Cuánto cambia** (con ratón, en un monitor de 1440 px)

- Fila de tabla: de 63 a 47 px (celdas de 11 × 14 a 8 × 12; botón de icono de la fila, 30 px).
- Controles: `--touch-target` de 40 a 36 px y `--touch-target-lg` de 44 a 40. **Con el dedo
  (`pointer: coarse`) siguen en 40/44.**
- Espaciado: `--space-3…6` de 12 · 16 · 24 · 32 a 10 · 14 · 20 · 26 px.
- Radios: tarjeta de 22 a 14 px, botón y campo de 12 a 8, y el resto en proporción. Las píldoras de
  las vistas, la paginación, los selectores y las etiquetas pasan a esquina corta.
- Cifras grandes (`--text-2xl`) de 32 a 28 px y `--text-xl` de 22 a 20. El texto de lectura no
  cambia, y el saludo de la cabecera (`PageHeader`, `--text-3xl`) conserva sus 36 px y su fila.
- Menú lateral de 252 a 238 px; barra superior de 68 a 60 px.
- La pantalla de ejemplo del catálogo (`Fundamentos / Densidad`) pasa de 1605 a 1254 px de alto.

**Lado a lado en vez de debajo**

- `StatCard`: la cifra va a la derecha de su etiqueta; la barra y la nota, debajo a todo el ancho.
- `Card`: la descripción va junto al título mientras quepa.
- `Mosaic`: las secciones cortas comparten fila antes (columnas del 85 % del mínimo pedido).
- Gráficos de barras más bajos (hasta 190 px).

**Todos los componentes**

Cada medida escrita a mano tiene su versión compacta (`tokens.css`, «Densidad compacta:
componentes»): menú lateral, barra, cajones, tablas, paginación, diálogos, avisos, gráficos, pasos,
calendario, agenda, cupos y rol. Las notificaciones de `AppShell` y `DetailDialog` dejan sus
separaciones fijas y toman la escala. Lo decorativo (puntos, flechas de los tooltips, la palanca
del interruptor, los tamaños de `Avatar`) no cambia.

**Para volver al aspecto de 2.0.0**

- Preferencia nueva `density`: `'compact'` (por defecto) · `'comfortable'`, en
  `usePreferences` / `applyPreferences`. En `AppShell`, «Densidad» en la personalización, junto
  al contraste y el tamaño del texto; se recuerda con `preferencesKey`.
- Sin `AppShell`: `data-densidad-hrl="normal"` en `<html>`.
- Tokens nuevos: el grupo `compact` de `tokens.json`, generado en `tokens.css`.

**Catálogo**

- `Fundamentos / Densidad`: la aplicación completa en las dos densidades, y las dos lado a lado.
- Interruptor «Antes · v2.0.0 / Después · compacta» abajo a la derecha de cada historia (Shift+D).

## 2.0.0 — 27/11/2026

Tooltips menos invasivos y menos movimiento. Es mayor por lo que cambia en la pantalla de cada
sistema sin tocar su código: los botones dejan de mostrar su etiqueta oscura y las pantallas dejan de
armarse por partes. No se quitó ni se renombró ninguna prop.

**Tooltips: donde se piden, no en cada botón**

- **`Tooltip` no sale sobre un control.** Si envuelve un botón, un enlace o un campo habilitado, no
  abre nada: el control ya dice lo que es (su texto o su `aria-label`), y una burbuja oscura en cada
  botón tapaba lo que se estaba mirando a cada paso del puntero. Lo decide el componente, así que
  ningún sistema tiene que tocar los tooltips que ya escribió. Un control deshabilitado la conserva:
  es el único modo de saber por qué no se puede pulsar.
- **`Tooltip` cambia de forma**: anclado al elemento (encima, o debajo si no cabe) y no al costado
  del cursor; espera `--delay-tip` (0,3 s) antes de salir al pasar el puntero, para que pasar de
  camino a otra cosa no abra nada, y sale al instante por teclado. Es más pequeño (280 px, texto de
  12,5 px). `body` deja de ser obligatoria; `placement` admite `right`.
- **`InfoTip`** (nuevo): el ⓘ que explica una cifra, una abreviatura o una columna, junto a lo que
  explica. Es un botón de verdad (Tab, nombre accesible «Qué significa: …»). Con ratón vive lo que
  dura el puntero encima; con el dedo queda abierto hasta otro toque. Props: `label` **(req.)**,
  `title`, `children` (o `body`), `size`.
- **`DataTip`** (nuevo): la lectura de un dato de un gráfico, una tarjeta blanca encima del punto
  con rótulo, cifra y detalle. Se desliza de un punto al siguiente. Props: `open`, `anchor`
  (`{x, y}` o `{x, top, bottom}`), `label`, `value`, `detail`, `children`, `hint` (pista al pie,
  «Clic para ampliar») y `expanded` (la lectura ampliada que quien la usa fija con un clic).
- **`StatCard`**: con `info`, la explicación va detrás de un ⓘ junto a la etiqueta, no sobre la
  etiqueta entera. **Ya no lleva icono de severidad**: el triángulo de `suspect` y `abnormal`
  rompía la alineación de una fila de cifras, porque unas tarjetas lo tenían y otras no. Lo dicen la
  etiqueta, la nota y el color de la barra.
- **`StackedBars` y `SeriesBars`** leen cada barra con `DataTip`, encima de ella, en vez de la
  burbuja que seguía al cursor.
- Tokens nuevos: `--tip-bg`, `--tip-fg`, `--tip-muted`, `--tip-border`, `--datatip-bg`,
  `--datatip-fg`, `--datatip-muted`, `--datatip-border`, `--shadow-datatip` (con su versión oscura),
  `--duration-tip` y `--delay-tip`.

**Movimiento: solo los gráficos**

Se probó una pantalla que se armaba sola (tarjetas en cascada, cifras que contaban desde cero,
dígitos que rodaban, una pestaña que se fundía en otra, botones que cedían al pulsarlos) y se retiró:
retrasaba la lectura de pantallas que se abren todos los días, cortaba la fluidez en equipos modestos
y, mientras contaba, mostraba cifras que no eran.

- **Lo único que se mueve al llegar son los gráficos**: sus barras crecen y sus arcos se cierran cada
  vez que se muestran, como hasta ahora, y al cambiar los datos las barras de `StackedBars`,
  `SeriesBars` y `Sparkline` se reacomodan en vez de saltar.
- **Sin entrada**: `.hrl-content` (la pantalla), `Card`/`.hrl-section`, `StatCard`, `.hrl-aviso`,
  `MascotAlert`, las etapas de `Funnel` y las filas de `Ranking`. La prop `delay` de `StatCard` solo
  retrasa ya el crecimiento de su barra.
- Lo que flota (diálogos, cajones, menús, avisos, burbujas) conserva su entrada y su salida.
- Token nuevo: `--duration-draw` (0,8 s), lo que tarda en trazarse la línea de un gráfico.
- No hay interruptor de animaciones: con movimiento reducido en el sistema operativo, lo que entra
  solo se funde.

## 1.11.0-redesign.9 — 24/11/2026 (prelanzamiento)

Tres arreglos de accesibilidad que encontró axe-core en las pruebas en navegador del Sistema de Reporte
Estadístico:

- **`Calendar`**: los días van en filas, una por semana (`role="row"`, `display: contents`, así la rejilla
  se ve igual). Una `role="grid"` con sus celdas sueltas no se recorría como tabla en un lector de
  pantalla (`aria-required-children` y `aria-required-parent`, críticas).
- **`DropdownMenu`**: `aria-haspopup`, `aria-expanded` y `aria-controls` van en el botón que abre el menú,
  no en el `span` que lo envuelve, que no los admite y el lector no los anunciaba (`aria-allowed-attr`,
  crítica). Si el disparador no es un elemento, el `span` se vuelve botón.
- **`Input kind="password"`**: el campo se nombra solo con su etiqueta (`aria-labelledby`). El botón
  «Mostrar la contraseña» va dentro del `<label>` y el campo se anunciaba como «Contraseña * Mostrar la
  contraseña».

No cambia ninguna prop.

## 1.11.0-redesign.8 — 24/11/2026 (prelanzamiento)

Tres cosas que el Sistema de Reporte Estadístico resolvía por su cuenta y vuelven al kit:

- **`LoginScreen`, prop `remember`** (`{ label, hint?, defaultChecked? }`): una casilla para mantener
  la sesión iniciada, entre la contraseña y el botón, con su ayuda debajo en texto de apoyo (en el
  ingreso tiene que leerse sin buscarla). Su valor llega en `onSubmit` como `remember`. Sin la prop no
  se dibuja y `remember` llega en `false`: qué significa «mantener» lo decide cada sistema. Antes había
  que meterla en `footer`, debajo del botón.
- **`StatCard` angosta**: la cifra ya no pasa por debajo de su tendencia. Cada tarjeta mide su ancho
  (consulta de contenedor): si es angosta, la cifra baja un escalón (`--text-xl`); si aun así no cabe,
  la tendencia pasa a su propia línea; una cifra más ancha que la tarjeta se corta dentro de ella.
  «S/ 43,938.00» se partía y se montaba sobre las barras.
- **`SeriesBars` a ancho de teléfono**: si los meses no caben bajo sus barras, se muestra uno de cada dos
  (o tres…), siempre el último, y los demás dejan su hueco. Se mide con el gráfico dibujado y se vuelve a
  medir al cambiar de ancho. Cada barra sigue diciendo su mes en el tooltip y en su `aria-label`. Antes
  se montaban unos sobre otros.

No quita ni renombra ninguna prop.

## 1.11.0-redesign.7 — 15/11/2026 (prelanzamiento)

Arreglos del menú lateral vistos en el Sistema de Reporte Estadístico (Windows, con la barra de
desplazamiento clásica):

- **`AppShell`, perfil**: al pasar el cursor por la cuenta, un tooltip da el nombre completo, el cargo y
  el correo, con el menú abierto o plegado. En el menú se recortan con puntos suspensivos y antes solo
  se podían leer completos con el menú plegado. Ahora el tooltip abarca el avatar y los textos.
- **`AppShell`, menú**: ya no aparece una barra de desplazamiento horizontal. Un rótulo de grupo largo
  («Reportes de hospitalización») no se partía y ensanchaba el menú 8 px cuando la barra vertical de
  Windows ocupaba 15 px de su ancho. Ahora el rótulo se recorta con puntos suspensivos y el menú solo se
  desplaza en vertical (`overflow-x: hidden`; el relleno de 4 px sigue dejando ver el anillo de foco).

No cambia ninguna prop.

## 1.11.0-redesign.6 — 13/11/2026 (prelanzamiento)

Arreglos de alineación vistos al usar el kit dentro de EVA (React 18, MUI y su CSS global):

- **`FilterBar`**: los botones van en la última columna de la primera fila con hueco; con 3 filtros
  quedan a su lado en vez de dejar una fila vacía. Las columnas siguen el ancho de la propia barra
  (consulta de contenedor): 4, 2 dentro de una tarjeta angosta y 1 en un celular, y las etiquetas no se
  parten en dos líneas. La barra y su pie van ahora dentro de un `div.hrl-filtros`; `columns` sigue fijando
  las columnas.
- **`Input`**: el campo de texto y la lista tienen el mismo alto (44 px) aunque la aplicación dé estilos a
  todo `input` (p. ej. `padding: 0.8rem`); antes el de texto quedaba 4 px más alto y la fila se descuadraba.
- **`SlotGrid`**: la leyenda muestra cada estado con un cupo en miniatura (mismo color, borde e icono que en
  la rejilla) y la cantidad delante: «2 ocupados en SIGH», «14 ya pasaron». Separa los grupos por tono y
  nota, así dos orígenes del mismo estado ya no se suman en una sola entrada. Es una lista (`ul`).
- **Dependencias**: `react` y `react-dom` `>=18`. El kit no usa nada exclusivo de React 19 y EVA usa 18.

## 1.11.0-redesign.5 — 12/11/2026 (prelanzamiento)

**`Input kind="time"` y `kind="month"`.** Programar turnos pide una hora de inicio y fin, y un rol se arma por
mes; sin estos tipos cada sistema volvía a su propio campo. Se delegan al control nativo del navegador, como
`date`: su selector ya es accesible y sigue el idioma del sistema. No cambia nada de lo existente.

## 1.11.0-redesign.4 — 12/11/2026 (prelanzamiento)

**Componentes de agenda y programación.** Roles, salas y cupos se resolvían en cada sistema con tablas y
chips propios; ahora tienen su pieza en el kit. Todo es nuevo: no cambia ninguna prop ni el aspecto de lo
que ya existía.

- **`ScheduleGrid`**: personas en filas y días en columnas, con la primera columna fija y cada asignación
  como píldora de 28 px con tooltip (en un mes entero no cabe el alto táctil completo; queda sobre el
  mínimo de 24 px de WCAG 2.2).
- **`DayTimeline`**: un día a escala por recurso (sala, persona, equipo); los bloques que se cruzan bajan
  a otro carril en vez de taparse, y se marca la hora actual con `now`.
- **`SlotGrid`**: cupos hora por hora con estado por fondo e icono (libre, ocupado, retenido, bloqueado,
  ya pasó), marca de adicional y selección por teclado.
- **`CapacityMeter`**: capacidad usada por tramos, `role="meter"`, «12 de 20 · 8 libres». `total: null`
  es «sin dato», no cero, y el exceso sobre la capacidad se dice en vez de recortarse.
- **`Avatar`**: iniciales en un círculo del tono de la persona.
- **Tonos compartidos** (`TONES`, `toneVars()`), los mismos pares que `Badge`, más **`violet`** para
  distinguir un origen (otro sistema, otra sede) de un estado. Tokens nuevos `--violet-text` y
  `--violet-soft` en los cuatro temas (7,4:1 en claro y 8,4:1 en oscuro; AAA en alto contraste).
- **Iconos** `sh-refresh`, `sh-stethoscope`, `sh-door`, `sh-print` y `sh-fullscreen`.

## 1.11.0-redesign.3 — 02/11/2026 (prelanzamiento)

**Las vistas de la barra, centradas de verdad.** La píldora se centraba en lo que sobraba entre los dos lados de
la barra, y como casi nunca miden igual quedaba corrida hacia el más corto. Ahora, con ancho de escritorio, la
fila es una rejilla con lados iguales. Con poco ancho no cambia nada. No cambia ninguna prop.

## 1.11.0-redesign.2 — 02/11/2026 (prelanzamiento)

**Icono `sh-arrow-right`.** Una flecha de relleno para «entrar al detalle». El chevrón `sh-chevron` dice
«desplegar» o «pasar a la vista siguiente», y no se leía como abrir un registro. No cambia nada de lo existente.

## 1.11.0-redesign.1 — 31/10/2026 (prelanzamiento, rama `nueva-interfaz`)

**Nueva interfaz.** Cambio de aspecto de todo el kit, a partir del boceto «Dashboard estadístico» del equipo.
Lo que cambia y cuánto:

- **Tipografía.** Plus Jakarta Sans reemplaza a Public Sans (`--font-sans`), empaquetada en `fonts/` como
  antes (OFL). Cifras tabulares en toda la interfaz. `--text-2xl` pasa de 30 a 32 px y hay `--text-3xl`
  (36 px, el título de página) y `--weight-extrabold` (800).
- **Color.** Fondo de página `#f1f2f4`, texto `#101828`, bordes sólidos `#eaecee`. La acción principal es un
  verde agua (`--primary` `#107f6f`, 4,9:1 con blanco; de los tonos del boceto, el que llega a AA). Fondos
  tenues de estado sólidos (`--success-soft` `#e6f2f0`, `--warning-soft`, `--destructive-soft`,
  `--neutral-soft`). `--accent`/`tone="blue"` dejan de ser azules: son el verde profundo de los enlaces
  (`#086c60`). Tema oscuro y alto contraste rehechos con el mismo criterio (`npm run contrast`: todo AA, y AAA
  en alto contraste).
- **Tokens nuevos:** `--surface-sunken`, `--nav-text`, `--nav-icon`, `--radius-nav` (13), `--radius-tile` (18),
  `--toast-icono`, `--text-3xl`, `--weight-extrabold`. `--radius-card` pasa de 16 a 22 px; las sombras de
  tarjeta son más difusas.
- **Iconos solo de relleno.** Los 52 iconos se redibujaron como formas llenas (sin `stroke`), con los huecos
  recortados por `evenodd`. Nuevos: `sh-search`, `sh-plus`, `sh-sort`, `sh-more`. Los SVG sueltos que quedaban
  en Badge, StatCard, Input, Toast y DataTable pasan a `Icon`. La prueba de humo falla si el sprite vuelve a
  tener un trazo.
- **`AppShell`.** Menú lateral blanco (252 px) con la marca arriba —escudo, hospital y `brand`— y el **perfil
  al pie**; el módulo activo **invierte el color**: relleno verde agua con texto e icono claros. La barra
  superior pierde el avatar y el nombre del sistema: al inicio, replegar y la acción principal; **al centro,
  las vistas de la sección** en una píldora; al final, la campana y el menú de la cuenta. La cabecera de la
  página va siempre al principio del contenido. Props nuevas, opcionales: `date`, `primaryAction`
  `{icon,label,description,onClick}` y `tabs` `{items,active,onSelect,label}`. `banner` se sigue aceptando:
  su `status`, `actions` y `clock` van a la cabecera nueva; su `mascot` ya no se dibuja.
- **`PageHeader`.** Título de 36 px en extranegrita con el mensaje debajo; a la derecha la ruta (con icono) y
  la fecha (`date`, y la hora con `clock`); debajo, una franja con el estado (`status`) y las acciones, que
  sigue siendo el destino de `PageActions`. `PageBanner` sigue exportado pero el `AppShell` ya no lo usa.
- **`Card`.** Blanca, sin borde, esquina de 22 px y relleno de 22; el título a 17 px. **Ya no dibuja la barra
  de color ni la baldosa del icono**: `accent` e `icon` se aceptan sin error (y `accent` sigue fijando
  `--accent` dentro de la tarjeta).
- **Botones, pestañas y controles.** Botón de 40 px y esquina de 12; el secundario (`ghost`) es blanco con
  borde. `Tabs`, `SegmentedControl`, las pestañas del cajón y el paginador son píldoras grises con la opción
  activa rellena. El paginador usa flechas de icono con `aria-label` y marca la página con `aria-current`.
- **Tabla.** Cabecera sin fondo, gris y en negrita; filas con línea sólida tenue. No va en mayúsculas como el
  boceto: cambiaría unidades y siglas.
- **Insignias** en píldora con icono de relleno; **StatCard** con la cifra a 32 px, el icono en un círculo con
  borde y sin el salto al pasar el cursor; **diálogos** y **cajones** con la esquina de tarjeta.

- **`MascotAlert`** (nuevo): el aviso del momento dicho por Dr. Mochi. Mochi en una baldosa del color del tono
  y, a su lado, un globo de diálogo con la etiqueta, el título y el detalle; las acciones al extremo. `state`,
  `tone` (info·success·warning·danger), `label`, `icon`, `title`, `children`, `actions`. El `AppShell` lo pone
  bajo la cabecera con la prop `notice`.
- **`PageTabs`** (nuevo): una pantalla manda sus vistas a la píldora del centro de la barra por un portal, como
  `PageActions` hace con sus botones. Sin vistas, el centro queda libre. `TabsPill` es la píldora compartida.
- **La cuenta, al pie del menú, abre un menú** (hacia arriba) con `accountItems` del sistema, «Personalización» y
  «Cerrar sesión»: cerrar sesión nunca es un clic directo. El **engranaje** de la barra abre la personalización
  (modo oscuro, contraste, texto, enlaces); ya no hay hamburguesa en escritorio, solo en pantallas estrechas,
  donde abre el menú. **Replegar** el menú pasa de la barra a la cabeza del propio menú.
- **`PageHeader`**: la ruta va **encima** del título, pequeña, y no repite el título; a la derecha queda solo la
  fecha. La hora (`clock`) sigue disponible.
- **`StatCard`** solo dibuja su icono cuando la cifra avisa (`suspect`, `abnormal`): una fila de iconos iguales
  no decía nada.
- El foco que devuelve un cajón o un menú al cerrarse ya no abre el tooltip del botón (`focus.js`); el menú
  desplegable devuelve el foco al botón de verdad, no al envoltorio.
- Icono nuevo `sh-logout`. El cajón de notificaciones vacío ya no habla del «backend».
- **`StatCard` con tendencia** (`trend` `{points:{label,value,title?}[],label?,format?}`): barras pequeñas de los
  últimos periodos a la derecha de la cifra, la última en el color de la acción. Un periodo sin dato queda como
  hueco punteado, no como cero; el detalle de cada periodo se lee en el tooltip.
- **La cuenta, al pie del menú**, ya no abre personalización ni cierre: a su lado hay un solo botón con el icono de
  cerrar sesión y su tooltip. Solo con `accountItems` (cambiar de ámbito) el perfil abre un menú, con eso.
- `CompactSelect` toma la esquina y el relleno de los botones.
- **Replegar el menú vuelve a la barra**, al inicio, como en 1.10 (en pantallas estrechas abre el menú como
  cajón). La cabeza del menú queda solo con la marca.
- **Flechas a los lados de las vistas** (`TabsPill`, también en `PageTabs`): pasan a la vista anterior o a la
  siguiente, con tooltip que dice cuál es; en un extremo, la flecha de ese lado se desactiva.

Cambio de aspecto deliberado. API: solo se añaden props y componentes; nada se quita ni se renombra.

## 1.10.0-redesign.14 — 27/10/2026 (prelanzamiento, rama `redesign`)

**Vuelve el menú lateral blanco.** Se deshace el verde agua de 1.10.0-redesign.13 a pedido del equipo: el menú es
otra vez la superficie del tema (blanco en claro, la superficie oscura en oscuro), con el texto, la selección y el
logo de 1.10.0-redesign.12. Se retiran los tokens `--menu-*`; ninguna aplicación los usaba fuera del kit.

Cambio de aspecto deliberado; sin cambios de API.

## 1.10.0-redesign.13 — 26/10/2026 (prelanzamiento, rama `redesign`)

**Menú lateral en verde agua.** El `AppShell` pinta su menú con el degradado de la banda (de `#004b50` arriba a
`#008659` abajo), con texto e iconos blancos, en los dos temas. Antes era blanco en claro y gris en oscuro.

- Tokens nuevos `--menu-*` (`desde`, `hasta`, `texto`, `hover`, `activo`, `separador`, `placa`). No cambian
  con el tema, como `--banda-*`. En alto contraste el pie del degradado baja a `#005c43`.
- El módulo activo se marca con negrita, la barra blanca y un fondo **más oscuro**. Un fondo más claro dejaba el
  texto blanco en 3,6:1 al pie del degradado, por debajo de AA. El blanco queda en 4,61:1 sobre `#008659` y en
  9,90:1 sobre `#004b50` (`npm run contrast`).
- El logo va sobre una placa blanca dentro del menú, como en el tema oscuro: sus verdes no se leen sobre el verde.
- El anillo de foco del menú es blanco.

Cambio de aspecto deliberado; sin cambios de API.

## 1.10.0-redesign.12 — 11/10/2026 (prelanzamiento, rama `redesign`)

**`Dialog` a pantalla completa y sin X.** Dos props nuevas y opcionales:

- `size="full"`: ocupa la ventana menos un margen de 16 px (todo, en un teléfono). La cabecera y el pie quedan
  siempre a la vista y solo el cuerpo se desplaza, en vertical; nunca en horizontal. Para trabajos que necesitan
  todo el ancho y se recorren con los botones del pie (la corrección guiada de Reporte Estadístico).
- `closeButton={false}`: quita la X de la esquina, para diálogos que se cierran con un botón del pie que dice qué
  pasa al salir. Esc y el clic fuera siguen llamando a `onClose`.

Sin cambios de API existentes.

## 1.10.0-redesign.11 — 11/10/2026 (prelanzamiento, rama `redesign`)

**Grupos desplegables en el menú lateral.** `AppShell` acepta `collapsibleGroups`, la lista de títulos de `group`
que se pliegan y despliegan con un clic en su rótulo. Sirve para un bloque de módulos hermanos que crece con el
tiempo (los consolidados de cada área en Reporte Estadístico) sin alargar el menú de todos los días.

- El rótulo pasa a ser un botón de todo el ancho, con alto táctil mínimo, `aria-expanded`/`aria-controls` y un
  chevron que gira.
- Un grupo se abre solo cuando la pantalla activa cae dentro: cerrado, el menú escondería dónde está el usuario.
- Con el menú plegado el rótulo es una línea y no hay dónde hacer clic: el grupo muestra todos sus iconos.

Sin cambios de API existentes; la prop es nueva y opcional.

## 1.10.0-redesign.10 — 05/10/2026 (prelanzamiento, rama `redesign`)

**Plegar y desplegar el menú lateral ya no da tirones.** En todos los sistemas el menú tardaba en responder y la
animación se veía a saltos. Medido en Reporte Estadístico (compilación de producción, cuatro pantallas, plegar
y desplegar): el tiempo de bloqueo baja de 2,25 s a 0,76 s (−66 %) y los cuadros por animación suben un 40 %.

- **El contenido ya no se anima con su margen.** `.hrl-main` animaba `margin-left`, y el navegador recolocaba
  todo el contenido —tablas, gráficos, la banda— en cada cuadro; `Mosaic`, además, reacomodaba sus tarjetas en
  cada uno. Ahora el margen cambia de golpe (una sola recolocación) y `AppShell` desliza el contenido con un
  `transform` (técnica FLIP, Web Animations), que no recoloca nada. La animación no deja estilo al terminar, así
  que no convierte al contenido en bloque contenedor de un `fixed`. Con `prefers-reduced-motion` no se desliza.
- **El menú es un límite de recolocación** (`contain: size layout`): animar su ancho ya no recoloca el documento.
- **Más corto: 280 ms** (antes 420). Una sola variable, `--hrl-menu-duracion` en `.hrl-shell`, la leen el CSS y
  el JavaScript, para que menú y contenido vayan a la par.
- **Menos trabajo de React al plegar**: `IconSprite`, el menú, `PageBanner` y `PageHeader` están memorizados.
  Antes cada plegado volvía a recorrer los nodos de todos los iconos y repintaba la banda con la mascota.
- **Los rótulos del menú van en una línea** (`white-space: nowrap`): al desplegar, un rótulo partido en dos
  hacía saltar de alto a los módulos de debajo.
- `.hrl-shell` lleva `overflow-x: clip`, para que el borde del contenido que se desliza no saque una barra de
  desplazamiento horizontal.

Sin cambios de API.

## 1.10.0-redesign.9 — 03/10/2026 (prelanzamiento, rama `redesign`)

Preferencias de lectura, la primera parte del plan de personalización: **contraste**, **tamaño del texto** y
**subrayar enlaces**, en el cajón del perfil del `AppShell`, junto al modo oscuro. Se aplican al instante y una
región `aria-live` dice qué cambió.

- **Contraste** (Como el sistema · Estándar · Alto). «Como el sistema» lee `prefers-contrast: more` y sigue sus
  cambios en vivo. El alto contraste son dos capas nuevas de `tokens.json` (`lightHigh`, `darkHigh`) que solo
  sobrescriben lo que cambia: texto a 7:1 (AAA), bordes sólidos de 3:1 o más, acciones más oscuras. Además, las
  tarjetas cambian la sombra por un borde, el foco pasa a 3 px y los enlaces se subrayan siempre.
- **Tamaño del texto** (100 · 115 · 130 · 150 %). La escala `--text-*` pasa a `rem` y se multiplica por
  `--hrl-escala-texto`; al 100 % mide lo mismo que antes. Las seis alturas fijas que tenían texto dentro (barra
  superior, ver contraseña, número de avisos, número de paso, sello del detalle, valor de las barras) pasan a
  altura mínima para no cortarlo.
- **Subrayar enlaces**: los enlaces de texto y `Button tone="link"` dejan de depender solo del color.
- **Nuevos**: `Switch` y `SegmentedControl` como primitivos; `usePreferences`, `readPreferences`,
  `applyPreferences` (para aplicar antes del primer render) y `AppShell preferencesKey`.
- **`npm run contrast` mide cuatro modos**: AA en claro y oscuro estándar; en alto contraste, 7:1 para el texto,
  3:1 para bordes y foco, y nada translúcido salvo los velos.
- Queda pendiente del plan: los colores escritos a mano dentro de las reglas (85, casi todos grises de
  separadores) aún no cambian con el contraste, y el espaciado del texto y el movimiento como preferencias.

## 1.10.0-redesign.8 — 03/10/2026 (prelanzamiento, rama `redesign`)

- **`PageBanner` respeta el borde de la página.** Iba pegada al menú lateral y quedaba más ancha que las
  tarjetas de debajo, que llevan 32 px a cada lado. Ahora tiene ese mismo margen (12 px por debajo de
  720 px), configurable con `--hrl-banda-borde` para un sistema con otro borde.

## 1.10.0-redesign.7 — 03/10/2026 (prelanzamiento, rama `redesign`)

La cabecera en banda, elegida en el laboratorio de cabeceras de Reporte Estadístico (la variante «Ondas»).

- **`PageBanner` (nuevo).** La vista en una tarjeta con degradado del verde profundo al de la marca y ondas
  verde agua en la base. A un lado, migas, título y descripción; con `clock`, la hora tras la descripción
  («Sábado, 3 de octubre de 2026 | 5:36 p. m.»), que se actualiza sola. Al otro, el estado dicho una sola
  vez (`status`: icono, etiqueta y detalle; `tone="warning"` pone la etiqueta sobre amarillo), la mascota
  si se quiere (`mascot`) y las acciones: `Button tone="cta"` sale en blanco y `ghost` con borde claro.
- **`AppShell banner`.** Con `banner={{ status, mascot, actions, clock }}` la vista se presenta con
  `PageBanner` al principio del contenido, con el mismo `title`, `subtitle` y `breadcrumbs`. No va en la
  barra superior fija: es alta y fija se comería la pantalla. Sin `banner`, todo sigue igual.
- **Tokens `--banda-desde`, `--banda-hasta` y `--banda-texto`**, fijos en los dos temas: en oscuro `--brand`
  se aclara y el texto blanco dejaría de leerse. `npm run contrast` mide ahora la banda (4.61:1 en el
  extremo más claro) y la etiqueta de aviso.

## 1.10.0-redesign.6 — 03/10/2026 (prelanzamiento, rama `redesign`)

La mascota del hospital entra al kit: es identidad, como el logo, y la comparten todos los sistemas.

- **`Mascot` (nuevo): Dr. Mochi.** Un médico con forma de mochi —cuerpo redondo, bata blanca,
  estetoscopio y espejo frontal—, elegido en el laboratorio de mascotas de Reporte Estadístico.
  Estados `idle`, `thinking`, `done`, `problem` y `sleeping`; tamaños `sm` · `md` · `lg` · `xl` o px;
  `mouth={false}` la dibuja sin boca; con `interactive` responde al clic y al teclado (se aplasta,
  se aprieta y rebota, y con cinco clics seguidos se marea) y avisa por `onReact`.
- **No sigue el cursor**: tiene su propia mirada en cada estado (curiosa en reposo, lee de lado a lado
  al pensar, mira hacia abajo con un problema) y parpadea en todos. Un clic no suelta partículas.
- **Movimiento**: respira (inhala más rápido de lo que exhala) conservando el volumen, rebota como
  gelatina al aterrizar, se dobla al inclinarse y los accesorios se balancean con retraso. Con
  `prefers-reduced-motion` conserva la expresión, la mirada y el parpadeo, sin desplazamientos.
- **Tokens `--mascota-*`** (grupo de identidad, no cambian con el tema): el cuerpo es `#2fbfa0` y el
  resto se deriva de él. Sin contorno y sin brillo en los ojos, por decisión de diseño.

## 1.10.0-redesign.5 — 03/10/2026 (prelanzamiento, rama `redesign`)

Vuelve la medida de la tarjeta de antes; de redesign.4 queda la banda y el mosaico.

- **`Card` recupera su tamaño**: 24 px de relleno, `--radius-card` (16) y `--shadow-card`, sin borde. El
  título vuelve a `--text-lg`. Compacta se leía apretada.
- **Vuelve la barra de color (`accent`)**, y el icono se suma a ella: va en una baldosa teñida con el
  mismo color. Barra, icono, título, estado (`meta`) y acción (`actions`) siguen en una sola banda.
- **Borde de la página como antes**: 32 px a los lados en la cabecera y la barra, 28 px sobre el contenido.
- **`Mosaic stacked`** (nuevo): una sección debajo de otra, aunque quepan lado a lado.

## 1.10.0-redesign.4 — 03/10/2026 (prelanzamiento, rama `redesign`)

Rediseño de las tarjetas y del borde de la página, elegido en el laboratorio de variantes de Reporte
Estadístico (la «banda» con el icono de sección y la geometría de mosaico).

- **`Card`: la cabecera es una banda.** Icono (`icon`), título y descripción, estado (`meta`, nuevo) y
  acción (`actions`) a la misma altura; en una tarjeta angosta el estado y la acción bajan solos. Antes
  iban en filas propias y dejaban un hueco largo entre el estado y el botón.
- **Sin barra de color junto al título**: marcaba cada sección sin decir nada (verde en casi todas).
  `accent` se acepta pero ya no se dibuja; la sección se reconoce por su icono, y el color queda para el
  estado. Cambio de aspecto deliberado.
- **Un solo relleno**: 12 × 16 en lugar de 24, radio 10 (`--radius-md`) en lugar de 16, borde fino y
  sombra corta. El título baja a `--text-md`. Las aplicaciones no deben añadir relleno dentro.
- **`Card wide`**: siempre a lo ancho dentro de un `Mosaic`.
- **`Mosaic` (nuevo)**: las secciones de una página, acomodadas solas por su forma. Las tarjetas cortas
  seguidas comparten fila; las que traen tabla, calendario, pasos, tira u otra rejilla, y lo que no es
  tarjeta, ocupan la fila entera; si una fila queda incompleta, se reparte el ancho. Recalcula al cambiar
  el ancho o el contenido.
- **Borde de la página: 16 px.** La cabecera (`PageHeader`) y la barra superior pasan de 32 a 16 px a los
  lados, y el contenido arranca a 16 px de la barra (antes 28): la página quedaba metida hacia el centro.

## 1.10.0-redesign.3 — 02/10/2026 (prelanzamiento, rama `redesign`)

Salió de auditar Reporte Estadístico con la skill «impeccable» (técnica: accesibilidad, rendimiento,
adaptación, tema, integridad).

- **Movimiento reducido: una alternativa, no un apagado.** Todo se cortaba a 0,01 ms y solo dentro de
  `.hrl-nuevo`, así que los diálogos, avisos y tooltips (`.hrl-portal`) seguían animándose y el esqueleto
  de carga dejaba de decir «cargando». Ahora se redefinen los keyframes: entradas y salidas conservan el
  fundido sin desplazarse; spinner, barra indeterminada y esqueleto pulsan en el sitio; la campana y el
  anillo de alerta se quedan quietos. Va al final de `tokens.css`, porque gana el último `@keyframes`.
- **Superficies del navegador con el sistema**: selección de texto (`--selection`), cursor y casillas
  nativas en el color de marca, barras de desplazamiento con el tema, subrayado separado del texto y
  cifras tabulares en tablas, `NumberCell`, `StatCard` y `.hrl-mono`.
- **Anillo de foco del sistema** para todo lo enfocable (los botones y el menú mostraban el del navegador).
- **`--scrim`** para los velos de cajones y del menú en el teléfono: en oscuro el velo anterior casi no se veía.
- **`SeriesBars` ya no desborda en un teléfono**: el lienzo no tenía `min-width: 0` y el bloque de meses vacíos medía 90 px fijos.
- **`Button tone="link"`**: la acción que se lee como enlace dentro de una celda. Las aplicaciones la
  escribían con un `<button>` propio.

## 1.10.0-redesign.2 — 02/10/2026 (prelanzamiento, rama `redesign`)

- **`doctor` y `upgrade` aceptan tags de prelanzamiento** (`#v1.10.0-redesign.1`). `doctor` avisaba
  que npm «tomaría la rama por defecto», y no es así: un tag de prelanzamiento es tan fijo como
  cualquier otro. `comparar` ordena como semver (un prelanzamiento va antes de su versión final);
  `upgrade latest` sigue sin elegir prelanzamientos.
- Los mensajes de `doctor`/`upgrade`/`init` y `package.json` apuntan a `DevHRL/hrl-core-ui`, no al
  repositorio personal anterior.

## 1.10.0-redesign.1 — 02/10/2026 (prelanzamiento, rama `redesign`)

Salió de evaluar Reporte Estadístico con la skill de UI/UX «ui-ux-pro-max», midiendo en el navegador
(contraste real, objetivos, foco con Tab, títulos, movimiento reducido, 375 px). Sin cambios que rompan
la API: todo lo nuevo es opcional o cambia solo lo que no cumplía.

- **Contraste del texto secundario.** `--subtle-foreground` era un alias de `--text-disabled` (3,15:1
  en claro, 4,46:1 en oscuro) y el kit lo usaba —junto con `--text-disabled` a secas— como color de
  texto: notas de `StatCard`, pistas de campo, rótulos del menú, fechas del historial, etiquetas de
  `Field`. Ahora tiene valor propio que llega a 4,5:1 (`#667482` en claro, `#8696a2` en oscuro) y esos
  textos lo usan. `--text-disabled` queda solo para lo deshabilitado. `npm run contrast`: 0 fallos.
- **Borde de los campos a 3:1** (`--input-border`: `#8493a1` / `#66737f`). Medía 2,73:1, por debajo
  del mínimo para el contorno de un control, y los campos lo tenían escrito a mano en vez de usar el token.
- **Foco visible en los campos**: anillo de 2 px con `:focus-visible` (antes solo cambiaba el color del
  borde de 1 px). También en `NumberCell`.
- **`AppShell`**: el contenido es `<main id="contenido-principal" tabIndex=-1>` (`ID_CONTENIDO` exportado)
  y hay enlace «Saltar al contenido», que mueve el foco sin tocar la URL. **Ya no exige 1440 px de ancho**:
  por debajo de 900 px el menú es un cajón que se abre con el botón del menú y se cierra con Esc, con el
  velo o al elegir una opción. En un teléfono la aplicación se desplazaba de lado.
- **`Card` con `headingLevel`** (2 por defecto). Era `h3` fijo, y toda página saltaba de h1 a h3. Los
  títulos de `Dialog`, `DetailDialog` y del cajón de notificaciones pasan a `h2`. El aspecto no cambia.
- **Ingreso**: sin `autocomplete="off"`, con `username` / `current-password` / `new-password` — los
  gestores de contraseñas vuelven a funcionar. `Input kind="password"` trae botón para mostrar u ocultar
  (`aria-pressed`). Icono nuevo: `sh-eye-off`.
- **Errores de campo asociados**: `error` y `hint` llegan al control por `aria-describedby`, y con
  `error` el control lleva `aria-invalid`.
- **`--text-secondary` en claro: `#637381` → `#5f6f7c`.** Sobre los fondos tintados (días del
  calendario, chips, subtítulos de `SelectionStrip`, cabeceras) medía 4,25–4,47:1; ahora no baja de
  4,52:1. El cambio de tono apenas se nota.
- La tarjeta de `LoginScreen` es el `<main>` de la página de ingreso.
- **Objetivos de 24 px** (WCAG 2.5.8) en el texto con `Tooltip` enfocable y en las cabeceras que
  ordenan una tabla, sin mover el texto (relleno con margen negativo).

## 1.9.0 — 02/10/2026

Cambio de aspecto deliberado de `ProgressSteps`, recién salido en 1.8.0. Sin cambios de API.

- **El check del círculo ya no se ve de otro color.** Usaba `sh-ok`, que dibuja un disco al 18 %
  detrás del check: dentro del círculo verde se leía como un segundo círculo de otro tono. Ahora el
  paso hecho lleva `sh-check`, un solo trazo. El paso con errores lleva un «!» de texto en lugar de
  `sh-crit` (mismo motivo).
- **Más minimalista.** Círculo de 28 px (antes 36) con borde de 1,5 px, línea de 1 px, sin halo en
  el paso actual (lo marcan el contorno y el número en color de marca y el título en negrita) y
  notas sin icono, en `--text-xs`: el estado ya lo dicen el círculo y el texto.
- Las notas usan `--muted-foreground`, no `--subtle-foreground`: en `--text-xs` el gris de
  deshabilitado no llega al contraste de texto normal.

## 1.8.0 — 02/10/2026

Un componente nuevo. Sin cambios en los existentes.

- **`ProgressSteps`: círculos unidos por una línea, para un recorrido corto que va hacia
  adelante** (subir → revisar → enviar). Salió del módulo de carga de Excel de Reporte
  Estadístico, donde las fichas de `Steps` no se leían como pasos sucesivos. Misma forma de
  pasos y mismo vocabulario de estado que `Steps` (`empty`·`partial`·`ok`·`error`), así que
  cambiar de uno a otro es cambiar el nombre. **No se pulsa**: dice dónde se está; moverse lo
  hacen los botones de cada paso. El estado va con icono en el círculo y con la nota en texto;
  el paso activo lleva `aria-current="step"` y un halo. Respeta `prefers-reduced-motion`.
- `Steps` sigue siendo el de los formularios largos que se recorren en cualquier orden.
- Catálogo: historias `Primitivos / ProgressSteps`.

## 1.7.1 — 28/09/2026

- **`AppShell`: con el menú abierto se veían los dos logos, el extendido y el escudo, uno al lado del
  otro.** La regla que oculta el escudo tenía la misma especificidad que `.hrl-logo { display: block }`,
  que va más abajo en `tokens.css`, y perdía. Ahora va anidada en `.hrl-sidebar__logo`. Comprobado
  en el catálogo, abierto y plegado. Sin cambios de API.

## 1.7.0 — 28/09/2026

Correcciones del menú lateral plegado y de la pantalla de ingreso que dos sistemas
(Reporte Estadístico y Vigilancia Oncológica) estaban arreglando cada uno por su cuenta en
su `estilos.css`. Sin cambios de API. Es menor y no parche porque el menú plegado cambia de
aspecto a propósito.

- **`AppShell`: con el menú plegado, el logo por defecto es solo el escudo.** `HrlLogo` no
  es un `<img>` y la regla que reducía el logo al plegar solo alcanzaba a un `<img>`: el logo
  extendido (158 px) quedaba cortado en los 76 px del menú. Ahora `AppShell` monta los dos
  (`.hrl-sidebar__logo-completo` y `.hrl-sidebar__logo-escudo`) y el CSS muestra el que
  corresponde. Un `logo` propio sigue funcionando igual.
- **Los módulos del menú quedan a la misma altura abierto y plegado.** Al plegar subían: el
  bloque del logo perdía alto (ahora tiene `min-height` de 99 px, el del logo extendido con
  su relleno) y los rótulos de grupo se ocultaban y la separación entre grupos cambiaba de
  relleno. Ahora el rótulo conserva su alto, sin texto, con una línea punteada en su lugar;
  desaparece el borde superior que se ponía entre grupos. Un logo propio de más de 78 px de
  alto sí mueve el menú.
- **`LoginScreen` y `ChangePasswordScreen` ocupan exactamente la ventana, sin scroll.** El
  relleno se sumaba a `min-height: 100vh` (el `border-box` global no alcanzaba al propio
  `.hrl-nuevo`) y la página crecía 32 px. Si la ventana es más baja que la tarjeta, se desplaza
  la tarjeta y no la página; con menos de 600 px de alto la tarjeta se compacta (logo de
  190 px, menos relleno).
- Catálogo: historia `Layout / AppShell / Menú plegado`.

**Al actualizar:** borrar las copias locales de estos arreglos y dejar `AppShell` sin `logo`.
En Reporte Estadístico, `LOGO_MENU` en `App.jsx` y los bloques «logo del menú» e «ingreso» de
`estilos.css`; lo mismo en Vigilancia Oncológica (`AppNuevo.jsx`).

## 1.6.1 — 23/09/2026

Correcciones que salieron de usar 1.6.0 en `ficha_14`. Sin cambios de API.

- **`upgrade` borra la caché de dependencias de Vite** (`node_modules/.vite`). Con la caché de la
  versión anterior, la aplicación salía en blanco con «The requested module … does not provide
  an export named 'ChangePasswordScreen'» al usar un componente nuevo del kit. Es una caché: se
  regenera sola. Si el servidor de desarrollo está abierto hay que reiniciarlo (`upgrade` lo avisa).
- **`doctor`: la marca `hrl-nativo` también vale dentro de la etiqueta**
  (`<button /* hrl-nativo: motivo */ type="button">`). Antes solo se reconocía en la línea de la
  etiqueta o la anterior, y en un `return (` o un `.map()` la línea anterior no admite comentario.
- **`init`: el ejemplo de `AppShell` ya no lleva `logo`** (desde 1.6.0 lo pone el kit) y no
  recomienda pasar uno propio.
- `MIGRACION.md`: la página en blanco tras subir de versión, y que un `logo-icon.png` viejo en el
  proyecto (favicon, login o barra lateral) se sustituye por el del kit.

## 1.6.0 — 23/09/2026

**El kit deja de depender de internet y de que cada proyecto rehaga lo mismo.** Salió de
la primera migración completa a un proyecto real (`ficha_14`): el kit y `doctor` estaban
en verde y aun así la interfaz salía con otra tipografía, con el logo viejo y el icono de
Vite, sin los fondos del login, con 67 estilos en línea, 17 colores escritos a mano y el
login devolvía 502.

**Nuevo, en el kit**

- **Fuentes propias.** `tokens.css` pedía Public Sans e IBM Plex Mono a Google Fonts con un
  `@import`. En una red sin salida a internet (la de un hospital) el sistema caía en
  Helvetica o Arial sin ningún error. Ahora son archivos del paquete (`fonts/`, unos 75 kB,
  licencia OFL en `fonts/LICENSE.txt`) con `@font-face` y `font-display: swap`. La familia
  sigue llamándose `Public Sans`: ningún token cambia. El bundler del proyecto los empaqueta
  al importar `tokens.css`; comprobado compilando `ficha_14` con Vite (cuatro `.woff2` con
  hash, ninguna petición externa).
- **`HrlLogo`** y el logo del hospital en el paquete (`assets/`). `variant="full"` (escudo,
  nombre y hospital) o `"mark"` (solo el escudo). **`AppShell` lo dibuja solo** cuando no se le
  pasa `logo`; `logo={null}` deja la barra lateral sin marca. En el tema oscuro se asienta
  sobre una placa clara, porque sus verdes no se leen sobre fondo oscuro. Cambio de
  comportamiento: un proyecto que no pasaba `logo` verá ahora el del hospital.
- **`LoginScreen` y `ChangePasswordScreen`**: pantalla de ingreso y de cambio obligatorio de
  contraseña, con **la fachada del hospital según la hora** (seis tramos: amanecer, mañana,
  tarde, atardecer, noche iluminada, noche), como en el sistema anterior. No consultan nada:
  reciben `onSubmit` y muestran el mensaje si lanza. Las fachadas pasaron de 38 MB (PNG) a
  1,2 MB (WebP a 1600 px) para poder viajar en el paquete; solo se descarga la de la hora.
  `backdrop` = `auto` · `none` · o un tramo fijo. También se exportan `backdropForHour(h)` y
  `LOGIN_BACKDROPS`.
- **`Stack` y `Grid`**: filas, columnas y rejillas con separación de la escala nueva
  **`--space-1…6`** (4, 8, 12, 16, 24, 32 px; también en `preset.space`). Reemplazan al
  `style={{ display: 'flex', gap }}` suelto.
- **`Input` acepta `autoFocus`**. Antes la prop se ignoraba en silencio: la casilla de usuario
  del login de `ficha_14` nunca recibía el foco.
- La identidad del hospital (logo, escudo, fachadas) ya es del kit: `design.md` lo dice
  expresamente y sigue prohibido lo que es de un sistema concreto (pacientes, endpoints…).

**Nuevo, en la herramienta (`init` y `doctor`)**

- **`init` cambia el icono de pestaña de Vite** por el escudo del hospital: copia
  `assets/icono-hrl.png` a `public/` y enlaza `index.html`. Idempotente; `--dry-run` lo anuncia.
- **`doctor` avisa** de: recursos que se cargan de internet (CDN, Google Fonts) en
  `index.html`, CSS o código; icono de pestaña de la plantilla de Vite; clases `hrl-…` usadas
  sin definir (en el kit o en el proyecto); **colores escritos como literal**; y **HTML nativo
  con equivalente en el kit** (`<button>`, `<input>`, `<select>`, `<textarea>`, `<table>`; no
  marca `<input type="file|hidden|radio">`). Una excepción justificada se anota con un
  comentario `hrl-nativo: motivo` en esa línea o la anterior. Son avisos, no errores; `init`
  los lista como pasos «manual» con su arreglo. Los comentarios no cuentan. Código en
  `bin/lib/revisiones.mjs`.
- **`MIGRACION.md`** (viaja en el paquete): recorrido, lo que falla con su arreglo, el ingreso,
  cómo probar de punta a punta (un proxy de desarrollo apuntando al puerto equivocado dio un 502
  que ninguna herramienta ve), equivalencias y lo que el kit aún no cubre.

**Comprobaciones**

- `npm run fuentes` (`scripts/check-fuentes.mjs`, en `verificar` y en el CI): falla si `tokens.css`
  carga algo por http(s), si falta un archivo que referencia (fuentes, logo, fachadas) o si
  `fonts/` o `assets/` dejan de publicarse.
- `npm run humo` monta `Stack`, `Grid`, `HrlLogo`, `LoginScreen` y `ChangePasswordScreen`, y comprueba
  los tramos horarios, el logo por defecto de `AppShell` y `logo={null}`.
- `npm run cli` pasa de 27 a 42 comprobaciones.
- Historias de Ladle: Layout, HrlLogo y Pantallas de acceso (con las seis fachadas).
- `build.mjs` ya no copia `tokens.css` a `dist/` (nada lo usaba: `exports` apunta a la raíz) y así el
  paquete no duplica fuentes e imágenes.

Subir desde 1.5.x: `npx hrl-core-ui upgrade v1.6.0`; después `npx hrl-core-ui init` para el icono
y la lista de pendientes.

## 1.5.0 — 21/09/2026

**Herramienta de integración: `npx hrl-core-ui`.** Integrar el kit en un proyecto eran
siete pasos manuales (instalar con el tag, cargar `tokens.css` antes que los estilos,
montar el sprite, importar solo del punto de entrada, escribir el contrato del
proyecto, añadir una prueba de humo, actualizar con el ciclo de tag). Es justo el tipo
de trabajo que falla cuando se hace a mano; ahora son dos comandos y una comprobación.
Sin dependencias nuevas: solo módulos de Node, dentro del paquete.

- **`init`** integra el proyecto: fija la versión, carga `tokens.css` antes que los
  estilos propios (estático o dinámico), escribe el contrato (`CLAUDE.md`, con un bloque
  del kit delimitado por marcas) y añade el script `kit:doctor`. Idempotente; `--dry-run`.
- **`doctor`** comprueba la integración: versión fija, instalada y coherente con el
  lockfile; orden de los estilos (un CSS de otra rama `if/else` no cuenta); imports por
  rutas internas; copia local del kit; sprite de iconos; **nombres obsoletos** (con
  `--fix` los reescribe); contrato; y que 10 componentes **se monten** con el React del
  proyecto. Código 1 si hay errores; `--strict` también con avisos (para CI).
- **`upgrade`** cambia el tag, instala, comprueba que **solo cambió el kit** en el
  lockfile (si no, lo restaura y reinstala), muestra el CHANGELOG entre versiones, refresca
  el bloque del contrato y corre `doctor`. Si `npm install` falla, deja `package.json` y
  el lockfile exactamente como estaban.
- `src/deprecated.js` exporta `DEPRECATED` (`icons` y `props`): una sola tabla de nombres
  obsoletos que leen los componentes y `doctor --fix`. Los alias ya existentes no cambian.
- `npm run cli` prueba la herramienta contra un proyecto de ejemplo (27 comprobaciones) y
  forma parte de `verificar` y del CI. `upgrade` se probó además con `npm install` real
  contra un repositorio git local con dos versiones etiquetadas, incluida la versión
  inexistente (restaura todo) y la repetida.
- Nuevos campos de `package.json`: `bin`, `repository`; `bin/` entra en `files`.

La herramienta viaja en el paquete desde esta versión: un proyecto anterior sube primero
a mano y desde ahí ya la tiene.

## 1.4.1 — 21/09/2026

Solo documentación. Corrige una afirmación **falsa** de 1.3.1.

1.3.1 decía que instalar con `git+https://` evitaba que el lockfile apuntara a
SSH. No es así: npm escribe `git+ssh://git@github.com/…` para cualquier repositorio
de GitHub, sea cual sea la forma de la dependencia. Tampoco obliga a tener una llave
SSH: probado con SSH desactivado, `npm ci` instala si hay credenciales https, y sin
ninguna credencial falla. El README lo explica ahora con lo comprobado y da la receta
para un CI (un token de solo lectura y `url.…insteadOf` para las dos direcciones).

## 1.4.0 — 21/09/2026

Los tooltips salen al costado del cursor y el menú desplegable queda dentro de la
ventana. Es un cambio de interacción deliberado (dónde aparecen), no de API.

**Tooltips.** Salían encima del cursor y, cerca del borde superior, se volteaban
hacia abajo arrancando a 6 px del puntero: lo tapaban. Además una transición de
0.12 s los dejaba atrás al mover el ratón y, al cambiar de lado, cruzaban por
debajo del cursor.
- Ahora salen **a la derecha del cursor** (20 px de separación, lo que libra la
  silueta del puntero), centrados en vertical, y pasan **a la izquierda** cuando
  no caben a la derecha. Siguen al cursor sin retardo.
- Con foco por teclado se anclan al costado del propio elemento, no encima.
- Pegados a un borde salían angostos y altos (157 px de ancho por 196 de alto):
  ahora llevan `width: max-content` y su ancho no depende del espacio libre.
- Comprobado con un navegador real en las cuatro esquinas, en una ventana de
  420 px, con `Calendar`, `SeriesBars` y `SelectionStrip`: ninguno tapa al
  cursor ni sale de la ventana.

**`DropdownMenu`.** Salía **fuera de pantalla**. Causa: `.hrl-menu` reutilizaba la
animación del tooltip, cuyo estado final es `translate(-50%, -100%)`, y el
`fill-mode: both` lo dejaba aplicado para siempre: el menú quedaba medio ancho a
la izquierda y todo su alto hacia arriba de donde debía (medido: `x -187…27`,
`y -71…78` para un botón en `x 32…149`). Además no miraba los bordes.
- Animación propia (`hrl-menuIn`).
- Mide su tamaño real al abrirse y se coloca **debajo del disparador o, si no cabe,
  encima**; se acota a la ventana en horizontal y, si no cabe entero por ningún
  lado, tiene desplazamiento propio (`max-height`).
- Con la flecha ↓ el foco sigue yendo al primer ítem.

**Interno.** `useFloatingTip` devuelve además `anchor(elemento, título, cuerpo)`
para el foco por teclado; `FloatingTip` acepta `gap` en el tip. Se retiran la
clase `hrl-tip--abajo` y sus keyframes. Nuevo `src/viewport.js`
(`anchoVisible()`): `window.innerWidth` cuenta el hueco de `scrollbar-gutter:
stable` (que `tokens.css` reserva en `<html>`) y el bloque contenedor de un
elemento fijo no, lo que dejaba las capas hasta 15 px fuera del área visible.

## 1.3.1 — 21/09/2026

Sin cambios de código ni de aspecto.

- `design.md` pasa a publicarse dentro del paquete: quien instala el kit puede
  leer el contrato en `node_modules/@hrl/core-ui/design.md` sin salir del proyecto.
- README: instalación con `git+https://` en lugar del atajo `github:` (que deja
  una dirección SSH en el lockfile y obliga a cada máquina a tener una llave con
  acceso), cómo autorizar un CI o servidor, el error `EALLOWSCRIPTS` y una guía
  paso a paso para consumir el kit en un proyecto.

## 1.3.0 — 19/09/2026

Toda la API pública queda en inglés y todos los tamaños de fuente salen de la
escala. Añade `design.md`, el contrato para modificar el kit.

**Nombres de icono en inglés.** 19 iconos tenían nombre en español; ahora se
nombran por lo que dibujan:

| Antes | Ahora | Antes | Ahora |
|---|---|---|---|
| `sh-chevron-abajo` | `sh-chevron-down` | `sh-sello` | `sh-stamp` |
| `sh-plegar` | `sh-sidebar-collapse` | `sh-semaforo` | `sh-traffic-light` |
| `sh-pastilla` | `sh-pill` | `sh-boletin` | `sh-bulletin` |
| `sh-gota` | `sh-drop` | `sh-bandeja` | `sh-inbox` |
| `sh-bisturi` | `sh-scalpel` | `sh-lapiz` | `sh-pencil` |
| `sh-lavadora` | `sh-washer` | `sh-tijeras` | `sh-scissors` |
| `sh-cubiertos` | `sh-cutlery` | `sh-caja` | `sh-box` |
| `sh-radiografia` | `sh-xray` | `sh-bebe` | `sh-baby` |
| `sh-llave` | `sh-wrench` | `sh-enviar` | `sh-send` |
| `sh-remitir` | `sh-share` | | |

Los nombres anteriores **siguen funcionando** (`ICON_ALIASES`) y avisan una vez
por nombre en desarrollo; se retiran en la próxima versión mayor.

**Valores de prop en inglés.** Mismo tratamiento, con los valores anteriores
aceptados como alias hasta la próxima mayor: `IconButton tone` (`plano` →
`plain`, `accion` → `action`), `DropdownMenu align` (`derecha` → `right`,
`izquierda` → `left`) y el `tone` de sus ítems (`peligro` → `danger`).

**Tamaños de fuente dentro de la escala.** El CSS tenía 35 `font-size` (y el
`DetailDialog` 5 `fontSize`) que no coincidían con ningún escalón: 13 px se
repetía 10 veces, junto a 10, 11.5, 12, 14.5, 15, 16, 18, 19, 20, 26 y 28.
Cada uno pasa al escalón más cercano; los empates suben, para no achicar texto:

| Antes | Ahora | Antes | Ahora |
|---|---|---|---|
| 10, 11.5 px | `--text-xs` (11) | 16, 18, 19 px | `--text-lg` (17) |
| 12 px | `--text-sm` (12.5) | 20 px | `--text-xl` (22) |
| 13 px | `--text-base` (13.5) | 26, 28 px | `--text-2xl` (30) |
| 14.5, 15 px | `--text-md` (14) | | |

**Es un cambio de aspecto**, de como máximo 2 px salvo la cifra del `GaugeArc`
(26 → 30 px). Sube el texto más chico (10 px era ilegible) y baja entre 0.5 y
2 px el de 14.5–19 px. `npm run literales` falla si un `font-size` vuelve a escribirse
como literal, y el CI lo ejecuta.

**Corregido.**
- 17 pictogramas (`sh-pill`, `sh-drop`, `sh-scalpel`…) tenían su `<symbol>`
  **dentro de cada `<Icon>`**, no en `IconSprite`: cada icono dibujado repetía en
  el DOM 17 definiciones con los mismos ids. Pasan a `IconSprite`, como el resto.
  Efecto: ahora, como los otros 34, **requieren `IconSprite` montado** (`AppShell`
  ya lo monta). La prueba de humo falla si un icono del registro no tiene su
  símbolo.
- El «Sin datos» de `GaugeArc` se partía en dos líneas y se salía del arco
  (ya pasaba antes; a 30 px se notaba más). Ahora va en una línea, a
  `--text-lg`, dentro del arco.
- Los comentarios de `tokens.json` mencionaban «tipo de cáncer» y módulos de una
  aplicación concreta; el kit no sabe de dominio (`design.md` § 1).

## 1.2.0 — 19/09/2026

La tipografía y las formas pasan a ser tan configurables como los colores.
Hasta ahora `--font-sans`, `--text-*` y `--radius-*` existían como tokens pero
casi ningún componente los usaba: el CSS tenía 53 radios y 85 tamaños de
fuente escritos como literal, así que cambiar un token no cambiaba nada.

- Toda `font-family` de `tokens.css` usa `var(--font-sans)` / `var(--font-mono)`
  (5 lugares que llevaban el nombre de la fuente escrito). Cambiar la fuente
  del sistema es ahora cambiar un token.
- 25 `border-radius` y 50 `font-size` que coincidían **exactamente** con un
  valor de la escala pasan a `var(--radius-*)` / `var(--text-*)`. Cada uno
  lleva el valor original como respaldo (`var(--radius, 12px)`), de modo que
  fuera de `.hrl-nuevo` / `.hrl-portal` —donde los tokens no existen— se ve
  igual que antes. Con los tokens por defecto el resultado es idéntico:
  se compararon las 72 historias del catálogo antes y después, y las
  diferencias que quedaron se explican por animaciones, datos aleatorios y
  la carga tardía de la fuente de Google, no por el CSS.
- Token nuevo `--radius-card` (16 px): es el radio de `Card`/`StatCard`, que
  no coincidía con ningún escalón de la escala.
- Sin cambios de API ni de aspecto por defecto. **Pendiente**: quedan
  literales que no coinciden con la escala (p. ej. `9px`, `13px`, `50%` de los
  círculos) y no se tocaron; llevarlos a la escala cambiaría el aspecto y es
  una decisión de diseño aparte.

Además, el repositorio suma un **catálogo visual** (Ladle): `npm run
ladle:serve`. Ver README.

## 1.1.2 — 18/09/2026

Solo declara `allowScripts` para `esbuild` en `package.json`, necesario para
instalar el kit por Git con npm reciente.

## 1.1.1 — 18/09/2026

Corrige los hallazgos que reportó `npm run contrast` en 1.1.0. Cada color se
oscureció lo mínimo posible en HSL (mismo matiz y saturación, solo baja la
luminosidad) para no cambiar la identidad de marca más de lo necesario.

- `--brand` (y con él `--primary`/`--success`/`--ring`) baja de `#00a76f` a
  `#008659` **en tema claro únicamente**: el texto blanco de un botón
  `primary` pasa de 3.11:1 a 4.62:1. El tema oscuro **conserva el verde
  original** — el mismo valor no puede servir a la vez al texto blanco del
  claro y al texto casi negro que ya usaba el oscuro (la ventana donde ambos
  llegan a 4.5:1 es de un punto de luminosidad, prácticamente inexistente);
  forzarlo habría bajado el oscuro de 5.35:1 a 3.65:1. Es la primera vez que
  `--brand` distingue tema, y queda documentado en tokens.json por qué.
- `--danger` baja de `#ff5630` a `#e52a00`: el texto blanco del botón
  `destructive` pasa de 3.17:1 a 4.52:1, en los dos temas (no está
  redefinido en oscuro).
- `--action-blue` baja de `#1877f2` a `#0e71f1`: el texto blanco del botón
  `accent` pasa de 4.23:1 a 4.52:1, en los dos temas.
- `--text-disabled` (de donde cuelga `--subtle-foreground`) baja de
  `#919eab` a `#8493a1` **en tema claro**, pero solo hasta 3:1, no 4.5:1: es
  el umbral que le corresponde porque su uso real es sobre todo iconografía
  (`EmptyState`, `StatCard`, `Steps`, iconos de `Input`) más un caso de
  estado deshabilitado, exento por la propia norma. Llevarlo a 4.5:1 lo
  dejaba a un paso de `--muted-foreground` (`#657585` contra `#637381`),
  perdiendo la diferencia entre "secundario" y "terciario" que existe a
  propósito. El texto oscuro no se tocó (ya daba 4.46:1, por encima de 3:1).
  El único uso real de texto que tenía —el metadato de una notificación en
  `AppShell`— se movió a `--muted-foreground`, que sí llega a 4.5:1.

Quedan, a propósito, tres combinaciones con `subtle-foreground` entre 3:1 y
4.5:1: es el trato correcto para un token pensado para iconos, no para texto
de lectura.

## 1.1.0 — 18/09/2026

`tokens.json` pasa a ser la única fuente de los tokens. `tokens.css` y
`src/preset.js` se generan desde ahí (`npm run tokens`) y dejan de editarse a
mano — que es exactamente cómo, sin que nadie lo notara, las dos copias del
kit habían llegado a diferir 658 líneas en esta hoja.

Consecuencia directa, no cosmética: `preset.color` tenía una selección hecha a
mano que se había desalineado de `tokens.css` — `row-hover`, `head-bg`,
`head-solido`, `fila-solida`, `toast-bg`, `brand-texto`, `text-primary`,
`text-secondary`, `text-disabled` y otros existían como variable CSS pero
`literalColor()` no podía devolverlos. Ahora `preset.color` cubre los 70
tokens de color declarados, en los dos temas. Aditivo: nada de lo que ya
existía cambió de valor ni de nombre.

Se agrega `preset.transition` (`fast`/`base`/`slow`, duración + curva ya
compuestas), resuelto desde los mismos tokens que `duration` y `ease`.

**Nuevo:** `npm run contrast` — verifica WCAG 2.1 AA (4.5:1 texto normal, 3:1
texto grande) de cada combinación texto/fondo real del sistema, en claro y en
oscuro. No bloquea el build. Primer resultado sobre esta paleta: dos
combinaciones no llegan ni al mínimo de texto grande (`subtle-foreground`
sobre fondo, ambas superficies, tema claro) y el texto blanco de los botones
`primary`, `destructive` y `accent` da entre 3.11:1 y 4.23:1 — por debajo de
4.5:1, el umbral que le corresponde a un texto de 13.5 px. Quedan reportadas,
no corregidas: cambiar un color de marca es una decisión de diseño.

## 1.0.0 — 17/09/2026

Primera versión extraíble. El kit venía funcionando dentro del Sistema de
Vigilancia Oncológica; esto es esa base, ya sin nada de ese hospital dentro.

**Componentes.** Primitivos (`Button`, `Input`, `CompactSelect`, `Checkbox`,
`NumberCell`, `Badge`, `Card`, `StatCard`, `Alert`, `Dialog`, `DetailDialog`,
`Tooltip`, `Tabs`, `Toast`, `DropdownMenu`, `Steps`, `SelectionStrip`,
`Skeleton`, `Spinner`, `EmptyState`), datos (`DataTable` con grupos de
columnas, `PaginatedTable`, `Pagination`, `Timeline`), gráficos en SVG y CSS
sin librería (`GaugeArc`, `Sparkline`, `StackedBars`, `SeriesBars`, `Funnel`,
`Ranking`, `SplitBar`, `Calendar`) y layout (`AppShell`, `PageHeader`,
`PageActions`, `FilterBar`).

**Lo que trae de serie, y no es casual:**

- Un dato ausente no se dibuja como cero. `SeriesBars` deja un hueco rotulado
  donde no hubo dato, y `NumberCell` distingue `null` de `0`.
- El color nunca es la única señal: cada estado lleva además icono o texto.
- Objetivo táctil de 40 px en todo control, y `aria-label` obligatorio en los
  que no tienen texto visible.
- Todo lo que flota (diálogos, menús, tooltips) se monta con portal, cierra con
  `Esc` y con clic exterior, y anima su salida antes de desmontarse.
- Modo oscuro por redefinición de tokens, nunca por reglas nuevas.

**API en inglés.** Nombres, props y valores. Los comentarios siguen en español.

**Sin dependencias.** Solo React como `peerDependency`. `esbuild` es
dependencia de desarrollo y no llega al consumidor.
