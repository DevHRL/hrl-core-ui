# Catálogo del Core UI

Índice de todo lo que ofrece `frontend/src/core-ui/`. Si algo no está aquí, no
existe en el sistema de diseño: créalo dentro del kit antes de usarlo, nunca en
el módulo que lo necesita.

**Stack real:** React 19 + Vite, CSS con custom properties. Sin Tailwind, sin
Radix, sin CVA, sin TanStack Table, sin TypeScript. El kit no tiene ninguna
dependencia más allá de React.

**Importación única:**

```jsx
import { Button, DataTable, PageHeader } from '@/core-ui';
```

También se puede importar por archivo (`@/core-ui/Button.jsx`) cuando importa
el tamaño del paquete.

**Idioma:** la API pública del kit —nombres, props y valores— está en inglés,
porque es el vocabulario del sistema de diseño y se comparte entre proyectos.
Los comentarios, las variables internas y el código de la aplicación siguen en
español.

---

## 1. Tokens

Los estilos no se escriben con valores, se escriben con tokens. La lista
completa está en `core-ui/tokens.css` (capa semántica) y en `core-ui/preset.js`
(mismo contenido como módulo JS).

`tokens.css` contiene los tokens y los estilos **del kit**, nada más. Lo propio
de cada sistema —sus tarjetas propias, su rejilla de paneles— vive en la hoja
de esa aplicación (aquí, `nuevo/estilos.css`), que se carga después. La
pantalla de ingreso y el logo del hospital **sí** son del kit (ver §5).

| Grupo | Tokens |
|---|---|
| Superficie | `--background` `--foreground` `--surface` `--surface-sunken` (baldosas dentro de una tarjeta) `--muted` `--muted-foreground` `--subtle-foreground` · menú: `--nav-text` `--nav-icon` |
| Acción | `--primary` `--primary-foreground` `--primary-strong` `--primary-hover` `--accent` `--accent-foreground` |
| Estado | `--destructive` `--destructive-foreground` `--destructive-text` `--success` `--success-text` `--warning` `--warning-fg` `--info` `--info-fg` |
| Fondos tenidos | `--info-soft` `--success-soft` `--warning-soft` `--destructive-soft` `--neutral-soft` |
| Formulario | `--border` `--input` `--input-border` `--ring` |
| Radios | `--radius` (8px) `--radius-xs` `-sm` `-md` `-nav` (8) `-lg` (9) `-xl` `-tile` (10) `-card` (14) `-full` · en cómoda 12 · 13 · 14 · 18 · 22 |
| Sombras | `--shadow-sm` `--shadow-md` `--shadow-lg` `--shadow-overlay` |
| Tipografía | `--font-sans` (Plus Jakarta Sans) `--font-mono` · `--text-xs` … `--text-3xl` (36 px, el título de página) · `--weight-*` (hasta `extrabold`, 800) · `--leading-*` |
| Movimiento | `--ease` `--duration-fast|base|slow` `--transition-fast|base|slow` |
| Táctil | `--touch-target` (36px con ratón; 40px con el dedo o en cómoda) `--touch-target-lg` (40px; 44px) |
| Espaciado | `--space-1` … `--space-6` (4 · 8 · 10 · 14 · 20 · 26 px; en cómoda 4 · 8 · 12 · 16 · 24 · 32). Las separaciones entre bloques salen de aquí; `Stack` y `Grid` las usan por ti. |

El modo oscuro redefine **solo tokens**, nunca reglas. Se activa con
`data-tema-hrl="oscuro"` en `<html>`; lo gestiona `applyTheme()`.

**Densidad.** Desde 2.1.0 el kit es **compacto** por defecto: más datos en una sola
vista, esquinas más cortas, y lo que cabe va lado a lado (la cifra de `StatCard`
junto a su etiqueta, la descripción de `Card` junto a su título). La preferencia
`density` (`'compact'` · `'comfortable'`) de `usePreferences` —«Densidad» en la
personalización de `AppShell`— vuelve al aspecto de 2.0.0 escribiendo
`data-densidad-hrl="normal"` en `<html>`. No hay que hacer nada para tener la
compacta.

```js
import { preset, token, literalColor, tokensToCss } from '@/core-ui';

token('primary');                 // 'var(--primary)'  ← para estilos
literalColor('primary', 'oscuro') // '#00a76f'         ← para canvas o SVG
tokensToCss();                    // el bloque CSS completo, para otro bundler
```

---

## 2. Primitivos

| Componente | Import | Props principales |
|---|---|---|
| `Button` | `@/core-ui` | `tone` cta·blue·ghost·danger·plain·link (`link`: acción que se lee como enlace, p. ej. abrir un registro desde su celda; 24 px de alto) · `size` md·sm · `icon` · `loading` · `disabled` · `onClick` |
| `IconButton` | `@/core-ui` | `icon` **(req.)** · `aria-label` **(req.)** · `tone` plain·action |
| `Input` | `@/core-ui` | `label` **(req.)** · `kind` text·number·date·time·month·password·select·textarea (`rows` 3 · `maxLength` con contador · `autoGrow`) · `value` · `onChange` · `options` `{value,label}[]` · `groups` · `error` · `info` · `required` · `searchIcon` · `disabled` · `labelHidden` · `autoFocus` · `kind="password"` trae botón para mostrar/ocultar (`aria-pressed`). `error` y `hint` se asocian al control con `aria-describedby`; con `error`, `aria-invalid` |
| `Combobox` | `@/core-ui` | `label` **(req.)** · `options` `{value,label,description?,disabled?}[]` o `groups` · `value` (o `null`) · `onChange(value, option)` · `placeholder` · `searchPlaceholder` · `emptyText` · `onSearch` (búsqueda en servidor; con `loading`) · `onCreate` + `createLabel` · `clearable` · `valueLabel` · `required` · `disabled` · `error` · `hint` · `info`. Selección con buscador: filtra sin tildes ni mayúsculas; ↑/↓, Inicio/Fin, Enter, Esc |
| `MultiCombobox` | `@/core-ui` | Como `Combobox`, con `value` `[]` y `onChange(values)` · `max` · `doneLabel` · `valueLabel(v)`. Los elegidos son fichas bajo el campo («Quitar …»); la lista no se cierra al elegir |
| `RadioCards` | `@/core-ui` | `label` **(req.)** · `options` `{value,label,description?,icon?,disabled?}[]` · `value` · `onChange` · `columns` (2) · `required` · `disabled` · `error` · `hint`. Una opción entre pocas que necesitan explicarse; `role="radiogroup"` con flechas |
| `FileInput` | `@/core-ui` | `label` **(req.)** · `accept` · `maxSize` (bytes) · `value` (`File`·null) · `onChange(file)` · `onReject(motivo)` · `preview` 'image' · `buttonLabel` · `dropLabel` · `required` · `disabled` · `error` · `hint`. Botón y zona para soltar; no sube nada |
| `DateField` | `@/core-ui` | `label` **(req.)** · `value` 'aaaa-mm-dd' · `onChange(iso)` · `min` · `max` · `placeholder` · `required` · `disabled` · `error` · `hint`. Se escribe dd/mm/aaaa o se elige en un calendario en español (RePág/AvPág cambian de mes) |
| `Badge` | `@/core-ui` | `label` · `tone` ok·warn·crit·info·none |
| `Card` | `@/core-ui` | `title` · `subtitle` · `total` · `meta` (el estado: insignias o chips) · `actions` · `flush` · `wide` (siempre a lo ancho en un `Mosaic`) · `headingLevel` (2 por defecto) · `href` / `onOpen` (el título pasa a ser el enlace y aparece la flecha al extremo; la tarjeta entera no es el enlace) · `linkComponent` · `children`. Tarjeta blanca sin borde, esquina de 22 px; la cabecera es el título con su descripción, y a la misma altura el estado y la acción. `accent` e `icon` se aceptan pero ya no se dibujan (1.11.0); `accent` fija `--accent` dentro |
| `Mascot` | `@/core-ui` | La mascota del hospital, Dr. Mochi. `state` idle·thinking·done·problem·sleeping · `size` sm 40·md 64·lg 104·xl 160 o px · `mouth` · `interactive` (clic y teclado: se aplasta; mantenido se aprieta; cinco clics lo marean) · `onReact` (`'tap'`·`'squeeze'`·`'dizzy'`) · `label`. Mira a su alrededor y parpadea solo, sin seguir el cursor. Sin `label` es decorativa: lo que expresa se dice también en texto. Colores en `--mascota-*` |
| `MascotAlert` | `@/core-ui` | El aviso del momento, dicho por Dr. Mochi (bajo la cabecera: `AppShell notice`). `state` (de `Mascot`) · `tone` info·success·warning·danger · `label` (la etiqueta corta) · `icon` · `title` **(req.)** · `children` (el detalle) · `actions` · `headingLevel`. Para lo que alguien tiene que hacer; un estado informativo no lo necesita |
| `StatCard` | `@/core-ui` | `label` · `value` · `note` · `severity` neutral·normal·suspect·abnormal·nodata (sin icono: el tono va en la barra) · `percent` · `info` (explicación detrás de un ⓘ junto a la etiqueta) · `delay` (retrasa el crecimiento de la barra) · `trend` `{points:{label,value,title?}[],label?,format?}` (barras de los últimos periodos junto a la cifra; `value: null` es un hueco, no un cero) |
| `Alert` | `@/core-ui` | `tone` info·success·warning·error · `title` · `action` · `children` |
| `Dialog` | `@/core-ui` | `title` **(req.)** · `subtitle` · `onClose` **(req.)** · `maxWidth` · `size` md·full (`full`: ocupa la ventana; cabecera y pie fijos, solo el cuerpo se desplaza en vertical) · `closeButton` (false quita la X; Esc y clic fuera siguen cerrando) · `footer` · `children` · `initialFocus` (ref del control que recibe el foco; si no, `data-autofocus`, el primer control del cuerpo o la primera acción del pie). Capa modal: foco adentro, Tab da la vuelta, fondo inerte, Esc cierra solo la capa de arriba (diálogos anidados) y el foco vuelve a quien abrió |
| `Drawer` | `@/core-ui` | `title` **(req.)** · `onClose` **(req.)** · `subtitle` · `actions` (junto a la X) · `footer` (acciones a la derecha) · `width` (420 px) · `padded` (false: cuerpo de borde a borde) · `initialFocus` · `children`. El cajón lateral de `AppShell` para el contenido del proyecto; misma gestión de foco que `Dialog` |
| `CommandPalette` | `@/core-ui` | `open` · `onClose` **(req.)** · `items` `{id,group?,label,hint?,icon?,keywords?,mono?,onSelect}[]` · `filter` (true: filtra sin tildes por etiqueta, pista y palabras clave; false: ya vienen filtrados) · `onQueryChange` · `loading` · `maxPerGroup` · `placeholder` · `label` · `emptyText(texto)` · `help` · `shortcut`. Buscar y saltar con el teclado; capa modal como `Dialog`. Con `useCommandShortcut(abrir)` se abre con Ctrl K / ⌘ K (`COMMAND_SHORTCUT` es el texto del atajo) |
| `DetailDialog` | `@/core-ui` | `title` · `subtitle` · `badge` · `icon` · `tone` · `fields` · `block` · `aside` · `onClose` |
| `Tooltip` | `@/core-ui` | `title` · `body` · `focusable` · `as` · `placement` top·right · `style` · Explicación breve de algo que **no es un control**: sobre un botón, enlace o campo habilitado no sale (uno deshabilitado sí, para decir por qué). Anclado encima del elemento; espera `--delay-tip` al pasar el puntero |
| `InfoTip` | `@/core-ui` | `label` **(req.)** · `title` · `children`/`body` · `size` · El ⓘ que explica una cifra, una abreviatura o una columna. Es un botón: Tab, «Qué significa: …», y se abre al tocarlo |
| `DataTip` | `@/core-ui` | `open` · `anchor` `{x,y}`/`{x,top,bottom}` · `label` · `value` · `detail` · `children` · `hint` · `expanded` · La lectura de un dato de un gráfico: tarjeta blanca encima del punto |
| `Tabs` | `@/core-ui` | `tabs` `{key,label}[]` · `active` · `onChange` · `alerts` · `style`. Píldora gris con la pestaña activa rellena, como las vistas de la barra |
| `Toast` | `@/core-ui` | `message` · `onClose` **(req.)** · `duration` (3600 ms) |
| `ToastHost` · `toast` | `@/core-ui` | `<ToastHost />` una vez; `toast.success·error·info·warning(title, { description, id, duration })` y `toast.dismiss(id?)`. Mismo `id` reemplaza; hasta 3 a la vista; el error dura 7 s y usa `role="alert"` |
| `DropdownMenu` | `@/core-ui` | `trigger` **(req.)** · `items` `{id,label,icon,onSelect,tone,disabled,separator}[]` · `align` |
| `Skeleton` / `SkeletonRows` | `@/core-ui` | `width` · `height` · `radius` / `rows` · `columns` |
| `Spinner` | `@/core-ui` | `text` · `height` |
| `EmptyState` | `@/core-ui` | `icon` · `tone` · `title` **(req.)** · `body` · `children` |
| `Switch` | `@/core-ui` | `label` **(req.)** · `checked` · `onChange` (recibe el booleano) · `description` (por defecto Activado/Desactivado). Interruptor `role="switch"` para lo que se aplica al instante; para un formulario que se envía, `Checkbox` |
| `SegmentedControl` | `@/core-ui` | `label` **(req.)** · `options` `{value,label,ariaLabel?}[]` · `value` · `onChange`. Una opción entre 2 a 5, a la vista: `role="radiogroup"`; Tab entra al elegido, las flechas cambian (con salto circular). Controles de 40 px |
| `Checkbox` | `@/core-ui` | `checked` · `onChange` (recibe el booleano) · `label` o `aria-label` **(req.)** · `disabled` |
| `NumberCell` | `@/core-ui` | `value` (número o `null`) · `onChange` · `aria-label` **(req.)** · `width` · `suffix` · `error` · `disabled` |
| `Steps` | `@/core-ui` | `steps` `{key,title,note,status,disabled?}[]` · `active` · `onChange` · `label` · `summary` (true: «Paso 3 de 6 · 2 completos»; o un nodo). `status`: empty·partial·ok·error·review (por revisar, con el ojo). Sin `disabled`, todos navegables |
| `ProgressSteps` | `@/core-ui` | `steps` `{key,title,note?,status}[]` · `active` · `label`. Círculos unidos por una línea para un recorrido corto que va hacia adelante; **no se pulsa** (para navegar un formulario largo, `Steps`). `status`: empty·partial·ok·error |
| `SelectionStrip` | `@/core-ui` | `items` `{key,title,subtitle?,marked?,tip?,description?}[]` · `active` · `onChange` · `label` |
| `Calendar` | `@/core-ui` | `year` · `month` · `selected` · `onSelect` · `statusOf(d)` full·partial·empty · `detailOf(d)` · `descriptionOf(d)` · `legend` |

## 3. Datos

| Componente | Import | Props principales |
|---|---|---|
| `DataTable` | `@/core-ui` | `columns` **(req.)** · `rows` **(req.)** · `sort` · `onSortChange` · `rowKey` · `rowClass` · `legend` · `empty` · `loading` · `loadingRows` |
| `PaginatedTable` | `@/core-ui` | lo de `DataTable` más `accent` · `perPage` (10) · `resizable` · `presorted` |
| `Pagination` | `@/core-ui` | `page` · `totalPages` · `perPage` · `totalItems` · `onChange` · `onPerPageChange` |
| `usePagination` | `@/core-ui` | `(rows, perPage)` → `{pageRows, page, pages, total, goTo, changing, hasPages}` |

**Forma de una columna:**

```js
{
  key: 'nombre',          // clave del dato
  label: 'Nombre',        // cabecera
  width: 160,             // opcional
  align: 'left|right|center',
  sortable: true,
  numeric: true,          // ordena como número, no como texto
  tooltip: 'Qué significa esta columna',
  render: (fila) => <span>{fila.nombre}</span>,
  group: 'SIS',                 // rótulo sobre un tramo de columnas contiguas
  groupTooltip: 'Qué agrupa',   // aclaración de ese rótulo
}
```

## 3.1 Agenda y programación

Para roles, turnos, salas y cupos. Comparten los tonos `ok`·`info`·`warn`·`crit`·`none`·`violet`
(`TONES`, `toneVars()`): los mismos pares texto/fondo que `Badge`. `violet` distingue un **origen**
(otro sistema, otra sede), no un estado. Con `outline` el tono va en el borde (borrador, pendiente).

| Componente | Import | Props principales |
|---|---|---|
| `ScheduleGrid` | `@/core-ui` | `columns` `{key,label,sublabel?,muted?}[]` · `rows` `{key,title,subtitle?}[]` · `entriesOf(row,col)` → `{key,label,tone?,outline?,tip?,ariaLabel?,onSelect?}[]` · `label` **(req.)** · `rowHeader` · `legend` `{label,tone,outline?}[]` · `empty` · `loading`. Rol de un mes: primera columna fija al desplazar; cada asignación es una píldora corta (28 px) con tooltip |
| `DayTimeline` | `@/core-ui` | `rows` `{key,title,subtitle?,blocks}[]` (bloque: `{key,start,end,label,detail?,tone?,outline?,tip?,onSelect?}`, horas `HH:MM`) · `start` (07:00) · `end` (20:00) · `step` (60) · `now` · `label` **(req.)** · `legend` · `empty`. Un día a escala: los bloques que se cruzan bajan a otro carril; lo que sale del eje se recorta y lo dice el tooltip |
| `SlotGrid` | `@/core-ui` | `slots` `{key,time,status,extra?,note?,tip?,tone?}[]` (`status` free·taken·held·blocked·past) · `label` **(req.)** · `onSelect` · `selectable(slot)` (por defecto, libres) · `selected` · `legend` · `empty`. Los cupos hora por hora, con fondo **e** icono; un solo punto de tabulación, flechas entre los elegibles |
| `CapacityMeter` | `@/core-ui` | `total` (`null` = sin dato, no cero) · `segments` `{key,label,value,tone?}[]` · `label` **(req.)** · `unit` · `compact` · `format`. Barra `role="meter"` con «12 de 20 · 8 libres» y tooltip por tramo; el exceso sobre la capacidad se dice, no se recorta |
| `Avatar` | `@/core-ui` | `name` · `size` sm·md·lg · `tone` · `label` (sin él es decorativo: el nombre va al lado) · `src` (foto; mientras carga o si falla, las iniciales) |

## 4. Gráficos

`GaugeArc` · `Sparkline` · `StackedBars` · `SeriesBars` · `Funnel` · `Ranking` ·
`SplitBar`. Todos en SVG o CSS, sin librería. `StackedBars` se lee por tramo
(`DataTip` encima de la barra) y anima cada tramo por separado; acepta `unit` para nombrar lo que
cuenta. Los gráficos son lo único del kit que se anima al aparecer: sus barras crecen cada vez que se
muestran y se reacomodan al cambiar los datos.

`SeriesBars` es la serie de una sola medida (a ancho de teléfono rotula un mes de cada dos o tres, siempre el último; todos siguen en su lectura): `points` `{key?,label,title?,value,detail?}[]`
donde `value: null` **no se dibuja como cero**. Un hueco en medio de la serie
sale punteado y rotulado; los periodos vacíos del final se agrupan en un bloque
(`emptyTail`).

## 5. Layout

| Componente | Props |
|---|---|
| `AppShell` | `navItems` `{id,label,icon,group?,badge?,href?}[]` · `collapsibleGroups` (títulos de `group` que se pliegan con un clic en su rótulo; se abren solos si contienen `active`) · `active` · `onSelect` · `title` · `subtitle` · `breadcrumbs` · `date` (la fecha bajo la ruta) · `actions` · `banner` `{status?,actions?,clock?,mascot?}` (el estado, sus acciones y la hora van a la cabecera; `mascot` ya no se dibuja) · `primaryAction` `{icon,label,description?,onClick}` (el botón verde agua al inicio de la barra) · `tabs` `{items:{id,label}[],active,onSelect,label?}` (las vistas de la sección, en la píldora del centro de la barra) · `user` `{name,email?,role?,avatar?}` (al pie del menú lateral, con un botón de cerrar sesión al lado; con `accountItems` el perfil abre un menú con ellos) · `accountItems` (ítems de `DropdownMenu` propios del sistema) · `notice` (nodo bajo la cabecera: `MascotAlert`) · `logo` (por defecto el escudo con el nombre del hospital y `brand`; `null` lo quita) · `brand` (nombre del sistema; el kit no lo sabe) · `themeKey` · `preferencesKey` (contraste, tamaño del texto, densidad, subrayar enlaces; se eligen en el cajón de personalización, junto al modo oscuro) · `notifications` · `onSignOut` · `linkComponent` (el `Link` del enrutador para el menú, las vistas y las migas con `href`; pásalo como constante) · `children`. Menú blanco: el módulo activo va relleno en verde agua. Plegado, quedan el escudo, los iconos y el avatar, con tooltip. · El contenido es `<main id={ID_CONTENIDO}>` (exportado; enfóquelo al cambiar de pantalla) con enlace «Saltar al contenido». Por debajo de 900 px el menú es un cajón |
| `Stack` | `direction` column·row · `gap` 1…6 (escala `--space-*`) · `align` start·center·end·stretch·baseline · `justify` start·center·end·between · `wrap` · `as`. Una fila o columna con separación fija: reemplaza `style={{ display: 'flex', gap }}`. |
| `Grid` | `min` (px, 240 por defecto: cuantas celdas quepan) · `columns` (número fijo; sustituye a `min`) · `gap` 1…6 · `as`. |
| `Mosaic` | `min` (px, 420 por defecto) · `gap` 1…6 · `stacked` (una debajo de otra) · `as`. Las secciones de una página, acomodadas solas: las `Card` cortas comparten fila; las que traen tabla, calendario, pasos o tira (o `wide`), y lo que no es tarjeta, ocupan la fila entera; una fila incompleta se reparte el ancho. |
| `HrlLogo` | `variant` full·mark · `width` (px o medida CSS) · `label`. El logo del Hospital Regional de Loreto, incluido en el paquete. `AppShell` lo pone solo en la barra lateral. |
| `LoginScreen` | `systemName` · `onSubmit({username,password,remember})` (async; si lanza, se muestra su mensaje) · `remember` `{label,hint?,defaultChecked?}`: casilla de mantener la sesión entre la contraseña y el botón (sin la prop no se dibuja) · `backdrop` auto·none·dawn·morning·afternoon·dusk·lit-night·night · `labels` · `footer`. Pantalla de ingreso con la fachada del hospital según la hora. Ocupa exactamente la ventana, sin scroll: si no cabe, se desplaza la tarjeta. No consulta nada. · Campos con `autocomplete` (`username`, `current-password`, `new-password`): funcionan los gestores de contraseñas |
| `ChangePasswordScreen` | `systemName` · `onSubmit({current,next})` · `minLength` · `rules` `{label,test}[]` (la política, comprobada en vivo; no se envía hasta cumplirla) · `backdrop` · `labels` · `footer`. Cambio obligatorio de contraseña, con el mismo fondo. |
| `AuthScreen` | `backdrop` · `systemName` · `title` · `intro` · `children` · `footer`. El fondo y la tarjeta del ingreso para otras pantallas de acceso: recuperar o restablecer la contraseña, confirmar un correo |
| `PasswordRules` | `rules` `{label,test(value)}[]` · `value` · `title`. La política de contraseña con su estado (icono y texto) mientras se escribe |
| `PageHeader` | `title` **(req.)** · `description` · `breadcrumbs` `{label,href?}[]` · `date` · `clock` · `status` `{icon,label,detail,tone}` · `actions` · `linkComponent`. La cabecera de la vista (la monta el `AppShell`): título de 36 px con el mensaje debajo; a la derecha la ruta y la fecha; debajo, el estado y las acciones (destino de `PageActions`) |
| `PageBanner` | (desde 1.11.0 el `AppShell` no la usa; se conserva para quien la monte suelta) `title` · `description` · `breadcrumbs` · `clock` (añade la hora: «… \| 5:36 p. m.») · `status` `{icon,label,detail,tone}` (`tone` warning: etiqueta sobre amarillo) · `mascot` (estado de `Mascot`; mejor solo en la portada) · `actions` (`Button tone="cta"` sale en blanco; `ghost`, con borde claro). Cabecera en banda: degradado verde con ondas, el título a un lado y el estado —dicho una vez— con sus acciones al otro. Colores fijos en `--banda-*`. Lleva el borde de la página (32 px; `--hrl-banda-borde` para otro). Conserva la ranura de `PageActions` |
| `PageTabs` | `tabs` `{key,label,href?}[]` · `active` · `onChange` · `label` · `alerts` · `linkComponent`. Lleva las vistas de la pantalla abierta a la píldora del centro de la barra, por un portal. Solo para vistas que no están en el menú lateral |
| `PageActions` | `children`. Lleva controles de la vista abierta (periodo, Exportar) a la ranura de `PageHeader`, junto al título, sin subir su estado al shell. |
| `FilterBar` | `children` (los campos) · `actions` · `footer` · `columns` |

## 5.1 Página pública (módulo `landing`, 2.2.0)

Para los sistemas que, además del sistema interno, tienen una portada abierta (qué hace la oficina, el
trámite, el equipo, los documentos). Es un módulo aparte: un sistema sin portada no carga nada de
esto. No reemplaza ningún componente ni token del kit; usa los mismos colores, fuentes, logo, iconos
y mascota, y sigue el modo oscuro, el alto contraste y el tamaño del texto.

```jsx
import '@hrl/core-ui/tokens.css';
import '@hrl/core-ui/landing.css'; // después de tokens.css
import { PublicShell, Hero, Section } from '@hrl/core-ui/landing';
```

Los componentes van dentro de `PublicShell` (o de un contenedor `.hrl-nuevo.hrl-publico`): ahí
viven los tokens de la portada (`--text-display`, `--text-4xl`, `--space-section`,
`--container-public`, `--public-header-height`, `--radius-hero`…), que se generan desde
`tokens.json` (`public.groups`) en `landing.css`.

| Componente | Props |
|---|---|
| `PublicShell` | `brand` · `links` `{href,label}[]` (anclas `#seccion` o rutas; la de la sección visible se marca con `aria-current`) · `cta` `{label,href?,onClick?}` · `footer` `{columns?: {title,links?,children?}[], legal?}` · `themeKey` (respeta el modo oscuro elegido dentro del sistema; no escribe nada) · `linkComponent` (el enlace del enrutador, para las rutas) · `logo` (`null` lo quita) · `children`. Cabecera fija con el logo, «Saltar al contenido» y `<main id={ID_CONTENIDO_PUBLICO}>`. Por debajo de 900 px las anclas pasan a un menú desplegable (Esc lo cierra). |
| `Hero` | `id` (`inicio`) · `eyebrow` · `title` (h1) · `description` · `actions` (`Button tone="cta"` sale en blanco y `ghost` con borde claro, como en `PageBanner`) · `aside` · `mascot` (estado de `Mascot` si no hay `aside`) · `backdrop` band (degradado y ondas de `PageBanner`, por defecto)·none (tarjeta blanca)·auto (fachada según la hora)·dawn…night |
| `Section` | `id` (el ancla; la cabecera fija no tapa el título) · `eyebrow` · `title` (h2, nombra la sección) · `description` · `actions` · `tone` default·band (franja blanca de borde a borde, para alternar) · `align` start·center · `children` |
| `ProcessSteps` | `steps` `{title,description?,icon?}[]` · `orientation` horizontal·vertical · `label`. Un trámite explicado en pasos numerados: cuenta el recorrido, no se pulsa (para el avance de alguien, `ProgressSteps`). |
| `PersonCard` | `name` · `role` · `photo` (sin foto, o si no carga, las iniciales) · `description` · `meta` · `headingLevel` (3). |
| `PeopleCarousel` | `label` · `perView` (4 en escritorio; 2 en tableta; 1 y un poco en el teléfono) · `children`. Fila con scroll-snap y botones anterior/siguiente; no avanza sola. Si todo cabe, es una fila fija sin botones. |
| `DocumentList` | `items` `{title,href,description?,format?,size?,updated?,download?}[]` · `label` · `empty`. Cada fila es un enlace entero, con el tipo y el peso a la vista. |

## 6. Hooks y utilidades

| Nombre | Para qué |
|---|---|
| `useExitAnimation(onClose)` | Retrasa el cierre para poder animar la salida. Lo usan Dialog, Drawer, Toast y los cajones. |
| `useMountedWhile(open)` | Mantiene montado un bloque mientras se anima su desaparición. |
| `useExpandedRows()` | Filas desplegables con fase de cierre, para tablas con detalle. |
| `useFloatingTip()` | Tooltip único compartido por muchos objetivos (miles de celdas). |
| `readTheme(key)` / `applyTheme(tema, key)` | Modo claro/oscuro. La clave de almacenamiento es un parámetro: `hrl_theme` por defecto. |
| `usePreferences(key)` / `applyPreferences(prefs, key)` | Preferencias de lectura: `contrast` (system·standard·high), `textScale` (1·1.15·1.3·1.5), `density` (compact·comfortable) y `underlineLinks`. `AppShell` ya las usa con `preferencesKey`. |
| `memoize(key, fn)` / `invalidate(prefix)` | Caché de promesas por clave, viva durante la sesión. |
| `sortRows(rows, sort, columns)` | Orden estable respetando `numeric`. |
| `variants(base, map, defaults)` / `cx(...)` | Variantes de clase y unión condicional. |

---

## 7. Ejemplos mínimos

### 7.1 Formulario con validación visual

```jsx
import { useState } from 'react';
import { Button, Input, Alert, FilterBar } from '@/core-ui';

export function FormularioUsuario({ onGuardar }) {
  const [form, setForm] = useState({ usuario: '', clave: '', rol: 'digitador' });
  const [errores, setErrores] = useState({});
  const [error, setError] = useState(null);

  const campo = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const enviar = () => {
    const errs = {};
    if (form.usuario.trim().length < 3) errs.usuario = 'Mínimo 3 caracteres.';
    if (form.clave.length < 8) errs.clave = 'Mínimo 8 caracteres.';
    setErrores(errs);
    if (Object.keys(errs).length) return;

    onGuardar(form).catch((e) => setError(e.message));
  };

  return (
    <>
      {error && <Alert tone="error" title="No se pudo guardar">{error}</Alert>}

      <FilterBar actions={<Button icon="sh-ok" onClick={enviar}>Guardar</Button>}>
        <Input
          label="Usuario"
          required
          value={form.usuario}
          onChange={campo('usuario')}
          error={errores.usuario}
          info="Identificador con el que ingresa al sistema."
        />
        <Input
          label="Contraseña"
          kind="password"
          required
          autoComplete="new-password"
          value={form.clave}
          onChange={campo('clave')}
          error={errores.clave}
        />
        <Input
          label="Rol"
          kind="select"
          options={['digitador', 'supervisor', 'administrador']}
          value={form.rol}
          onChange={campo('rol')}
        />
      </FilterBar>
    </>
  );
}
```

### 7.2 Tabla con ordenamiento, paginación y acción

```jsx
import { useState } from 'react';
import { PaginatedTable, Badge, IconButton, Tooltip } from '@/core-ui';

const columnas = (onVer) => [
  {
    key: 'codigo',
    label: 'Código',
    width: 120,
    sortable: true,
    tooltip: 'Identificador del registro en el sistema de origen.',
    // El identificador principal es el enlace de la fila.
    render: (f) => (
      <button type="button" className="hrl-enlace" onClick={() => onVer(f)}>
        {f.codigo}
      </button>
    ),
  },
  { key: 'nombre', label: 'Nombre', sortable: true },
  {
    key: 'total',
    label: 'Total',
    width: 110,
    align: 'right',
    sortable: true,
    numeric: true,
    render: (f) => f.total.toLocaleString('es-PE'),
  },
  {
    key: 'estado',
    label: 'Estado',
    width: 120,
    render: (f) => <Badge label={f.activo ? 'Activo' : 'Inactivo'} tone={f.activo ? 'ok' : 'none'} />,
  },
  {
    key: 'acciones',
    label: '',
    width: 64,
    align: 'right',
    // Y al final de la fila, el botón de acción explícito.
    render: (f) => (
      <div className="hrl-acciones-icono">
        <Tooltip title="Ver detalle" body="Abre la ficha completa del registro." focusable={false}>
          <IconButton icon="sh-eye" tone="action" aria-label={`Ver ${f.codigo}`} onClick={() => onVer(f)} />
        </Tooltip>
      </div>
    ),
  },
];

export function TablaRegistros({ filas, cargando, onVer }) {
  const [sort, setSort] = useState({ key: 'total', dir: 'desc' });

  return (
    <PaginatedTable
      columns={columnas(onVer)}
      rows={filas}
      sort={sort}
      onSortChange={setSort}
      rowKey={(f) => f.codigo}
      loading={loading}
      resizable
      empty="Ningún registro coincide con los filtros."
      legend={<span>El total agrupa todas las atenciones del periodo.</span>}
    />
  );
}
```

### 7.3 Modal de confirmación destructiva

```jsx
import { useState } from 'react';
import { Dialog, Button, Alert, Toast } from '@/core-ui';

export function BorrarPeriodo({ periodo, onBorrar }) {
  const [confirmando, setConfirmando] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [toast, setToast] = useState(null);

  const borrar = async () => {
    setOcupado(true);
    try {
      await onBorrar(periodo);
      setConfirmando(false);
      setToast(`Periodo ${periodo} eliminado.`);
    } finally {
      setOcupado(false);
    }
  };

  return (
    <>
      <Button tone="danger" icon="sh-trash" onClick={() => setConfirmando(true)}>
        Eliminar periodo
      </Button>

      {confirmando && (
        <Dialog
          title="Eliminar el periodo cargado"
          subtitle="Esta acción no se puede deshacer."
          onClose={() => setConfirmando(false)}
          maxWidth={520}
          footer={
            <>
              <Button tone="ghost" onClick={() => setConfirmando(false)}>Cancelar</Button>
              <Button tone="danger" loading={ocupado} loadingText="Eliminando…" onClick={borrar}>
                Sí, eliminar
              </Button>
            </>
          }
        >
          <Alert tone="warning" title={`Se borrarán todos los registros de ${periodo}`}>
            Los reportes que dependan de ese periodo dejarán de mostrarlo hasta que se vuelva a cargar.
          </Alert>
        </Dialog>
      )}

      <Toast message={toast} onClose={() => setToast(null)} />
    </>
  );
}
```

### 7.4 Página completa dentro del `AppShell`

```jsx
import { useState } from 'react';
import { AppShell, IconSprite, PageHeader, Button, Card } from '@/core-ui';

const NAV = [
  { id: 'inicio', label: 'Inicio', icon: 'sh-home' },
  { id: 'reportes', label: 'Reportes', icon: 'sh-pie', group: 'Análisis' },
  { id: 'ajustes', label: 'Ajustes', icon: 'sh-gear', group: 'Administración' },
];

const TITULOS = {
  inicio: { title: 'Inicio', subtitle: 'Resumen del periodo en curso' },
  reportes: { title: 'Reportes', subtitle: 'Exportaciones y series históricas' },
  ajustes: { title: 'Ajustes', subtitle: 'Parámetros del sistema' },
};

export default function App({ usuario, onSalir }) {
  const [activo, setActivo] = useState('inicio');
  const meta = TITULOS[activo];

  return (
    <div className="hrl-nuevo">
      <IconSprite />

      <AppShell
        navItems={NAV}
        active={activo}
        onSelect={setActivo}
        logo={<img src="/logo.png" alt="Nombre de la institución" />}
        title={meta.title}
        subtitle={meta.subtitle}
        breadcrumbs={[{ label: 'Inicio', href: '/' }, { label: meta.title }]}
        actions={<Button icon="sh-export" tone="blue">Exportar</Button>}
        user={{ name: usuario.nombre, email: usuario.correo, role: usuario.rol }}
        onSignOut={onSalir}
      >
        <div className="hrl-panel">
          <Card title="Contenido" subtitle="El módulo vive aquí dentro." accent="var(--primary)">
            <p>Lo que devuelva el módulo activo.</p>
          </Card>
        </div>
      </AppShell>
    </div>
  );
}
```

> `PageHeader` ya lo monta el `AppShell` con `title`/`subtitle`/`breadcrumbs`/
> `actions`. Se importa suelto solo para vistas que viven fuera del shell.

---

## 8. Qué no está en el kit (y por qué)

| Ausente | Motivo |
|---|---|
| Tailwind / preset de Tailwind | El sistema no usa Tailwind. `core-ui/preset.js` cumple el mismo papel: fuente única de tokens, importable desde otro proyecto. |
| Radix UI | Los primitivos que necesitan comportamiento (Dialog, DropdownMenu, Tooltip, Tabs) están implementados a mano con foco, `Esc`, clic exterior y navegación por teclado. |
| CVA | `variants()` en `core-ui/variantes.js` — mismo contrato en doce líneas. |
| TanStack Table | `DataTable` cubre orden, paginación, estado vacío y carga con props. Sin virtualización ni agrupación: si un módulo las necesita, se evalúa entonces. |
| lucide-react | El set vive en `core-ui/icons.jsx` como sprite SVG. Cambiar de set es sustituir ese archivo; el resto del código pide iconos por nombre. |
| Sonner | `Toast` propio, portalado y con animación de salida. |
| Botón con aspecto de enlace, tarjeta que se puede pulsar | Todavía no hay `Button tone="link"` ni un `Card` clicable. Mientras tanto, un `<button>` nativo se justifica con un comentario `hrl-nativo: motivo` (`doctor` lo respeta). |
| TypeScript | El proyecto es JS. Las formas de props están documentadas aquí y en los comentarios de cada componente. |
