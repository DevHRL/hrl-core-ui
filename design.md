# Contrato del sistema de diseño

Reglas obligatorias para cualquier cambio en este repositorio. No son
sugerencias de estilo: son lo que mantiene coherentes a todos los sistemas que
consumen el kit. Si una regla impide resolver algo, dilo y propón cambiarla; no
la rodees en silencio.

Este repositorio **es** el kit (`@hrl/core-ui`), no una aplicación. Las
aplicaciones lo instalan fijado a un tag y tienen su propio contrato, que
completa a este con sus reglas de uso.

El catálogo de lo que existe está en [`UI_CATALOG.md`](UI_CATALOG.md) y, para
verlo en pantalla, en el catálogo visual (`npm run ladle:serve`). Léelo antes de
crear un componente.

---

## 0. Stack real

React ≥ 19 (dependencia par, no se empaqueta) y CSS con custom properties.
**Sin Tailwind, sin Radix, sin CVA, sin TanStack Table, sin lucide, sin
TypeScript.** El kit no tiene ninguna dependencia de ejecución, y esa es una
propiedad que se conserva a propósito: quien lo instala no hereda nada más.

Las dependencias de desarrollo son las justas: `esbuild` (compila `src/` a
`dist/`), `@ladle/react` (catálogo) y `react`. No añadas una dependencia sin
pedirlo explícitamente y explicar qué problema concreto resuelve que no se
pueda resolver con lo que ya hay.

`dist/` se versiona a propósito: así una instalación por URL de Git funciona sin
que el consumidor compile nada. Nunca se edita a mano; sale de `npm run build`.

---

## 1. Estructura y fronteras

```
src/            Componentes, hooks y utilidades. Es lo que se publica.
tokens.json     ÚNICA fuente de los tokens (colores, escalas, movimiento).
tokens.css      Estilos del kit. Los bloques de tokens se GENERAN de tokens.json.
fonts/          Fuentes (woff2) que tokens.css declara con @font-face, y su licencia.
assets/         Identidad del hospital que el kit incluye: logo, escudo y las seis
                fachadas del login (WebP optimizado). tokens.css las referencia con url().
                Ningún recurso del kit se pide a internet: `npm run fuentes` lo impide.
dist/           Salida compilada de src/. Generada.
stories/        Catálogo visual (Ladle). No se publica en el paquete.
.ladle/         Configuración y estilos del catálogo, no del kit.
scripts/        Generación de tokens, comprobaciones y prueba de humo.
bin/            Herramienta `hrl-core-ui` (init, doctor, upgrade). Se publica en el
                paquete y usa solo módulos de Node.
```

- **`src/` no importa nada de fuera de `src/`.** Ni alias, ni rutas de otros
  proyectos. Sus imports son relativos: el kit debe funcionar copiado a otro
  proyecto sin depender de nada del anfitrión.
- **La identidad del hospital sí es del kit.** El logo, el escudo y las fachadas del
  login son del Hospital Regional de Loreto, no de un sistema: todos los sistemas del
  hospital los comparten, y por eso viajan en el paquete en vez de copiarse (y
  desactualizarse) proyecto por proyecto. Lo que sigue prohibido es lo de abajo.
- **El kit no sabe de ningún sistema concreto.** Ni de pacientes, ni de
  indicadores, ni del HIS, ni del nombre de una aplicación. Si un componente
  necesita datos, los recibe por props; si un texto nombra un dominio, no
  pertenece al kit. Los datos de ejemplo de `stories/` también son genéricos.
- Un componente del kit no hace `fetch` ni consulta un endpoint. Nunca.
- Lo que sea específico de un sistema vive en ese sistema, aunque parezca
  genérico. «Genérico y reutilizable de verdad» es una propuesta para el kit;
  «lo necesito aquí por si acaso» no lo es.

**Qué entra en el kit:** lo que le sirve a más de un sistema o a cualquier
sistema futuro —un componente, un token, un icono, una animación—. **Qué se queda
en la aplicación:** sus paneles, su vocabulario, sus datos, y los ajustes de un
componente dentro de su propio contexto (`.hrl-login__tarjeta .hrl-btn`). Al
revés no: el kit nunca sabe de la aplicación.

---

## 2. Prohibiciones de implementación

### 2.1 HTML nativo

Dentro de `src/` el HTML nativo es la implementación —aquí se construyen los
primitivos—, no un atajo. Pero un componente del kit tampoco debe reinventar a
otro: un tooltip es `Tooltip`, nunca `title="..."` (el del navegador tarda un
segundo en salir, no se lee con teclado y no respeta la tipografía del sistema);
un menú es `DropdownMenu`; un icono sale de `Icon`.

Las aplicaciones sí tienen prohibido el HTML nativo con contraparte en el kit
(`<button>`, `<input>`, `<table>`, modales a mano…). Eso se exige en su contrato,
no aquí; lo que sí se exige aquí es que exista la contraparte.

### 2.2 Nada de valores arbitrarios

Un color, un radio, una sombra, un tamaño de fuente o una duración salen de un
token, tanto en CSS como en estilos en línea:

```jsx
// NO
<span style={{ color: '#00544A', borderRadius: 12, fontSize: 13.5 }} />
// SÍ
<span style={{ color: 'var(--success-text)', borderRadius: 'var(--radius)', fontSize: 'var(--text-base)' }} />
```

- **El único sitio donde puede aparecer un literal de color es la definición del
  token** en `tokens.json` (y el `tokens.css` / `src/preset.js` que se generan
  de él). Introducir un color nuevo es añadirlo ahí primero.
- El valor original puede repetirse como respaldo dentro de un `var()`
  (`var(--text-sm, 12.5px)`): así un componente montado fuera de `.hrl-nuevo`,
  donde los tokens no existen, no pierde su tamaño.
- `npm run literales` falla si un `font-size` vuelve a escribirse como literal.
  Los radios y las duraciones de algunas animaciones todavía tienen literales que
  no coinciden con la escala: son deuda anotada en el `CHANGELOG.md`, no un
  permiso para añadir más.

Corolario del modo oscuro: un color de texto pensado para fondo claro es
ilegible sobre fondo oscuro. Por eso existen `--success-text`,
`--destructive-text`, `--warning-fg`, `--info-fg`, `--neutral-text`: se invierten
con el tema. Úsalos, nunca el hex.

### 2.3 Nada de iconos sueltos

Todo icono sale de `src/icons.jsx` vía `<Icon name="..." />`. **Solo iconos de relleno** (desde
1.11.0): formas llenas en una rejilla de 24, sin `stroke`, con los huecos recortados por
`fill-rule="evenodd"`; la prueba de humo falla si el sprite tiene un trazo. Añadir uno es
dibujar su `<symbol>` **dentro de `IconSprite`** (nunca dentro de `Icon`, que se
repite en cada uso) y declarar su nombre en `src/icon-catalog.js`. La prueba de
humo falla si un nombre del registro no tiene su símbolo.

Los nombres van **en inglés, en minúsculas, con guiones y con el prefijo `sh-`**,
según lo que dibujan (`sh-pill`, `sh-sidebar-collapse`), no según dónde se usan
hoy. Renombrar uno es un cambio de API: el nombre anterior pasa a
`ICON_ALIASES` y sigue funcionando hasta la próxima versión mayor (ver § 8).

---

## 3. Reglas de interacción

### 3.1 Capas flotantes

- Todo modal, cajón, menú y tooltip **cierra con `Esc` y con clic exterior**.
- Todo lo que use `position: fixed` se monta con `createPortal` en
  `document.body`. Motivo real: una animación con `transform` y `fill-mode: both`
  en un contenedor lo convierte en bloque contenedor y el `fixed` pasa a
  resolverse contra él; el diálogo aparece fuera de la vista.
- El cierre se anima antes de desmontar: `useExitAnimation`, no desmontar de golpe.
- Al cerrar un menú, el foco vuelve al elemento que lo abrió.
- **En el teléfono, «Atrás» cierra la capa** (2.6.0): `useBackClose(open, close)`,
  junto a `useExitAnimation`. Una capa sin él deja que el gesto de volver cambie la
  pantalla de detrás.
- **Tres burbujas, cada una con su trabajo** (2.0.0). `Tooltip`: explicación
  breve de algo que no es un control, anclada encima del elemento (debajo si no
  cabe); al pasar el puntero espera `--delay-tip` antes de salir. **Sobre un
  botón, un enlace o un campo no sale**: el control se explica solo, y una
  burbuja en cada botón tapaba lo que se miraba (uno deshabilitado sí la
  conserva, para decir por qué). `InfoTip`: el ⓘ junto a una cifra o una
  abreviatura. `DataTip`: la lectura de un dato de un gráfico, blanca y encima
  del punto. `FloatingTip` sigue al costado del cursor, solo en superficies con
  miles de celdas.
- **Lo único que se anima al llegar son los gráficos** (2.0.0): sus barras
  crecen cada vez que se muestran y se reacomodan al cambiar los datos. La
  pantalla, las tarjetas y las cifras no tienen entrada; lo que flota conserva
  su entrada y su salida. Se probó una pantalla que se armaba por partes y se
  retiró: retrasaba la lectura y cortaba la fluidez.
- **Un menú se abre hacia donde quepa** (debajo del disparador o, si no, encima) y
  se acota a la ventana en los dos ejes; si no cabe entero, se desplaza.
- El espacio disponible se mide con `anchoVisible()` (`src/viewport.js`), no con
  `window.innerWidth`: este cuenta el hueco de `scrollbar-gutter` y deja las
  capas hasta 15 px fuera del área visible.
- Cada capa flotante tiene **sus propios `@keyframes`**. Reutilizar los de otra
  deja su estado final aplicado para siempre por el `fill-mode: both`: así el
  menú heredó el `translate(-50%, -100%)` del tooltip y salía fuera de pantalla.

### 3.2 Acciones destructivas

`Dialog` y `Button tone="danger"` existen para que las aplicaciones confirmen
toda acción que borre o sea irreversible. El kit no decide cuándo; su trabajo es
que el diálogo diga qué se borra y qué consecuencia tiene.

**Mantener pulsado** (`holdToConfirm`, 2.5.0) es la segunda barrera: el botón
del `Dialog` que borra o que remite a otra oficina se mantiene 1,2 s en vez de
pulsarse. Evita el doble clic o el toque con el pulgar que confirma sin leer, y
no reemplaza al diálogo: el diálogo dice qué pasa, mantener pulsado asegura que
se quiso. Va en lo irreversible, no en guardar ni en enviar algo que se puede
corregir.

### 3.3 Avisos

`Toast` confirma que algo ocurrió (3600 ms por defecto; no lo cambies sin
motivo), `Alert` explica una condición que persiste en la página y `Dialog` solo
detiene al usuario cuando hace falta.

- El aviso lleva su X y **se detiene mientras el puntero está encima o el foco
  dentro** (2.4.0, WCAG 2.2.1); al salir sigue con lo que le quedaba.
- Puede llevar **una sola acción** sobre lo que acaba de pasar (`action`, p. ej.
  «Deshacer»). Una acción que no se puede perder no va en un aviso que se va
  solo: va en la página o en un `Dialog`.

### 3.3.1 Botones que no se pueden pulsar

Un botón que no se puede pulsar **dice por qué** (2.4.0): `blockedReason` en vez
de `disabled`. Sigue en el orden de tabulación (`aria-disabled`), el lector de
pantalla lee el motivo y con el puntero o el foco sale en una burbuja. `disabled`
queda para lo que no necesita explicación (mientras se envía, `loading`) o para
un botón que desaparece del flujo. El motivo dice qué falta, no qué es el botón:
«Faltan 2 errores por resolver», no «No disponible».

### 3.3.2 Formularios

- Un campo con error lo dice en su `error`; uno comprobado y correcto puede
  decirlo en `success` («Código disponible»). Nunca solo con el color.
- `readOnly` es un dato que ya quedó (borde punteado, se lee y se copia);
  `disabled` es «ahora no se puede» (gris).
- Al enviar con errores, el foco va a ellos: **`ErrorSummary`** arriba del
  formulario cuando son varios campos o el formulario es largo (recibe el foco,
  dice cuántos son y cada línea lleva a su campo por el `id` de `Input`). Desde
  el primer intento los errores se recalculan al escribir y `focusKey` cuenta
  los intentos;
  `focusFirstInvalid()` en un formulario corto.
- Con el dedo, el texto de un campo no baja de 16 px (`--text-control-touch`):
  por debajo, Safari de iPhone acerca la página al enfocarlo.
- Una fecha se elige con `DatePicker` (los atajos ahorran el calendario: «Mes
  anterior»); una opción entre muchas, con `Combobox`; entre pocas, con `Input
  kind="select"`. Lo que se comprueba contra el servidor se dice mientras ocurre
  (`checking`), no después.
- **En el teléfono, lo que se abre desde un campo sube como hoja desde abajo**
  (DatePicker, Combobox) y la búsqueda global ocupa la pantalla: una capa colgada
  de un campo, en 360 px, queda bajo el teclado o se sale por un costado.

### 3.4 Tablas

La convención que el kit muestra y las aplicaciones aplican:

- La **columna del identificador principal es el enlace** que abre el registro.
- Además, un **botón de acción explícito al final de la fila** con su
  `aria-label`.
- Nunca la fila entera clicable como único camino: rompe la selección de texto y
  no se alcanza con teclado.
- Diez filas por página (`ROWS_PER_PAGE`) y contador de registros siempre visible.
- Estado vacío con `EmptyState` que explique por qué está vacío; estado de carga
  con `loading` (esqueleto), no con la tabla vacía.
- **Cabecera fija** en una tabla de más de diez filas (2.4.0, `stickyHeader`
  'auto'): la tabla se desplaza dentro de su caja (70 % de la ventana) y la
  cabecera queda a la vista. Una tabla paginada no llega a ese caso.
- El orden de una columna tiene **tres estados**: el primero (descendente en
  números, ascendente en texto), el inverso y el original de las filas
  (`{ key: null, dir: null }`).
- Las cifras de una celda son de ancho fijo (`tabular-nums`): ya lo pone la tabla.
- En una tabla ancha, la **primera columna fija** (`sticky`) deja a la vista de
  qué fila es cada cifra al desplazar de lado (en el teléfono, siempre).
- Lo que se hace con varias filas a la vez va en **`BulkBar`**, que aparece solo
  con algo elegido; nunca un botón «Eliminar seleccionados» que espera arriba de
  la tabla.

### 3.5 Objetivos táctiles

En una pantalla táctil (`pointer: coarse`), mínimo **40 px** de alto en cualquier
control interactivo (`--touch-target`) y 44 px (`--touch-target-lg`) en acciones
principales o de uso frecuente, en cualquier densidad.

Con ratón, la densidad compacta (la de siempre desde 2.1.0) baja esos tokens a
**36 / 40 px**, y los botones de icono dentro de una fila de tabla a 30 px. Nunca
por debajo de 24 px (WCAG 2.5.8). Un control nuevo toma su alto de
`--touch-target`, no de un número: así sigue a la densidad y vuelve a 40 px con el
dedo sin escribir nada.

**Sin ratón no hay hover** (2.5.0): todo `:hover` va dentro de
`@media (hover: hover)`. En una pantalla táctil, el hover queda «pegado» tras un
toque y el botón parece encendido. Lo que solo se ve al pasar el puntero (el
lápiz de `EditableCell`) se muestra siempre con `hover: none`.

**Un control más bajo que 40 px amplía su zona, no su dibujo** (2.6.0): un
`::after` transparente, en el bloque «El dedo» del final de `tokens.css`. Y un
campo mide al menos 16 px de letra en táctil, o el iPhone acerca la página.

**Tablas en el teléfono** (2.6.0): una de registros (una fila es una cosa) va con
`mobile="cards"`; una matriz (meses en columnas) se queda como tabla, con la
primera columna a la vista. Una lista muy larga sin paginar también se queda como
tabla: en fichas mediría decenas de pantallas.

**Navegar en el teléfono**: por debajo de 900 px, el menú lateral es un cajón y
lo más usado va en pestañas al pie (`AppShell mobileTabs`, hasta cuatro), al
alcance del pulgar, con «Buscar» y «Menú».

### 3.5.0 Paletas de color

La preferencia `palette` cambia los colores de la marca, los fondos y las series; nunca los de
estado: verde es «salió bien», ámbar «atención» y rojo «error» en todas. Reglas:

- **La marca se tiñe con `--primary-soft`; el éxito, con `--success-soft`.** En Verde agua se ven
  igual, en las demás no: usar uno por otro dice «salió bien» donde no toca.
- Una paleta se agrega en `tokens.json` (`palettes.options`) con sus cuatro modos, y
  `npm run contrast` tiene que pasar. No se escribe su CSS a mano.
- Ningún color literal en un componente: no seguiría a la paleta.

### 3.5.1 Densidad

Dos densidades, elegidas por la preferencia `density` (`usePreferences`, o
«Densidad» en la personalización de `AppShell`):

- **Compacta** (por defecto): rellenos, separaciones, alto de controles y de filas
  medio escalón por debajo; esquinas más cortas; cifras grandes y titulares de
  tarjeta más bajos; y lo que cabe va lado a lado (la cifra de `StatCard` junto a
  su etiqueta, la descripción de `Card` junto a su título, más secciones por fila
  en `Mosaic`). El saludo de la cabecera (`PageHeader`) conserva su fila y sus
  36 px, y el texto de lectura no cambia.
- **Cómoda**: el aspecto de 2.0.0. Se activa con `data-densidad-hrl="normal"` en
  `<html>`, que es lo que escribe la preferencia.

Las medidas de la densidad son tokens (`compact` en `tokens.json`) más una capa
por componente al final de `tokens.css` («Densidad compacta: componentes»). Un
componente nuevo que escriba un relleno o un alto a mano lleva ahí su versión
compacta; si usa la escala (`--space-*`, `--radius*`, `--touch-target`), ya la
tiene.

### 3.6 Accesibilidad mínima

- Todo control sin texto visible lleva `aria-label`.
- El color nunca es la única señal: se acompaña de icono o de texto.
- Los tooltips se abren con `mouseenter` **y** con `focus`.
- `prefers-reduced-motion` está resuelto de forma global en `tokens.css`; no lo
  anules con animaciones en línea.
- Contraste WCAG 2.1 AA: `npm run contrast` mide cada combinación real de
  texto y fondo, en los dos temas. Por debajo de 3:1 el CI falla; entre 3:1 y
  4.5:1 solo sirve para iconografía y texto grande, y así se documenta.

---

## 4. Datos y honestidad de la interfaz

Los componentes tienen que poder decir la verdad:

- **Denominador cero no es 0 %.** Se muestra «Sin datos» (`StatCard
  severity="nodata"`, `GaugeArc value={null}`). Un 0 % afirma que se midió y dio
  cero.
- **Meta no registrada no es meta 0.**
- **Los meses sin datos no se dibujan como ceros.** `SeriesBars` recorta la serie
  en el último mes con datos y rotula el bloque vacío (`emptyTail`).
- Si una cifra puede leerse de dos maneras (personas o atenciones, suma por
  categoría o total único), el componente ofrece dónde decirlo: tooltip o leyenda.
- Toda cifra o abreviatura que hay que explicar lleva su ⓘ (`InfoTip`, `info`
  de `StatCard`); un botón no lleva tooltip: su texto o su `aria-label` lo dicen.

---

## 5. Tokens

`tokens.json` es la única fuente. Para cambiar un color, un radio, un tamaño o
una duración se edita ahí y se corre `npm run tokens`, que regenera los bloques de
`tokens.css` y `src/preset.js`. Nunca se edita a mano un bloque generado: el CI
falla si `tokens.css` o `preset.js` no coinciden con lo que produce el script.

Las escalas que un componente debe usar en vez de un valor suelto:

| Qué | Tokens |
|---|---|
| Tamaño de fuente | `--text-xs` 11 · `sm` 12.5 · `base` 13.5 · `md` 14 · `lg` 17 · `xl` 20 · `2xl` 28 · `3xl` 36 (en cómoda, `xl` 22 y `2xl` 32) |
| Familia | `--font-sans`, `--font-mono` |
| Radio | `--radius-xs/sm/md`, `--radius` (8), `--radius-nav` (8), `--radius-lg` (9), `--radius-xl` (10), `--radius-tile` (10), `--radius-card` (14), `--radius-full` · en cómoda 12 · 13 · 14 · 18 · 18 · 22 |
| Espaciado | `--space-1` … `--space-6`: 4 · 8 · 10 · 14 · 20 · 26 px; en cómoda 4 · 8 · 12 · 16 · 24 · 32 |
| Táctil | `--touch-target` 36 · `--touch-target-lg` 40 con ratón; 40 · 44 con el dedo o en cómoda |
| Movimiento | `--duration-fast/base/slow`, `--ease`, `--transition-fast/base/slow` |
| Capas | `--z-sticky` 2 · `--z-shell` 30 · `--z-bar` 40 · `--z-drawer` 90 · `--z-skip` 100 · `--z-dialog` 200 · `--z-menu` 210 · `--z-tip` 220 · `--z-toast` 240 (2.4.0). Una capa nueva toma su lugar de aquí, no un número |

El tema oscuro solo redefine lo que cambia; el resto se resuelve por cascada. Un
mismo valor no puede servir a los dos temas cuando cada uno necesita un contraste
distinto: en ese caso el oscuro lleva su propio override, documentado en
`tokens.json`.

---

## 6. Importaciones

- Dentro de `src/`, imports **relativos**.
- Los consumidores importan solo el punto de entrada público —`@hrl/core-ui` y
  `@hrl/core-ui/tokens.css`—, nunca un archivo suelto por ruta. Todo lo que el kit
  expone sale de `src/index.js`; si algo debe ser público, se exporta ahí.

---

## 7. Idioma

La frontera es la API, no el archivo:

- **En inglés, toda la API pública**: nombres de componente, props y valores de
  prop (`<Button tone="danger" size="sm" loading>`), y nombres de icono. Es el
  vocabulario del sistema de diseño y se comparte entre proyectos.
- **En español, todo lo demás**: comentarios, textos de ejemplo, documentación y
  variables internas.

Los comentarios explican **por qué**, no qué. Un comentario que repite lo que
dice la línea siguiente sobra.

---

## 8. Versiones y publicación

La versión es semántica:

- **Mayor**: quitar o renombrar una prop, un valor de prop o un icono sin dejar
  alias.
- **Menor**: añadir algo, o un cambio de aspecto deliberado (se anota qué cambió
  y cuánto).
- **Parche**: corregir sin cambiar la API ni el aspecto.

Un nombre que se renombra no desaparece: queda como alias con aviso en
desarrollo (`src/deprecated.js`: `ICON_ALIASES` y `PROP_ALIASES`) hasta la siguiente
versión mayor. Esas tablas son también la fuente de `hrl-core-ui doctor --fix`, que
reescribe el nombre viejo en los proyectos: si renombras algo, se añade ahí.

Para publicar:

1. Cambia lo que haga falta en `src/`, `tokens.json` o `tokens.css`.
2. Anota el cambio en `CHANGELOG.md`: qué cambió y por qué.
3. `npm run verificar`, `npm run contrast` y, si tocaste el catálogo,
   `npm run ladle:build`.
4. Sube la versión en `package.json` y crea el tag `vX.Y.Z`.
5. `git push` y `git push --tags`. El tag regenera la rama `catalogo` (el sitio
   público) y ninguna aplicación cambia sola.

Cada aplicación actualiza cuando decide, con `npx hrl-core-ui upgrade vX.Y.Z`: cambia
el tag, instala sin subir otras dependencias, muestra el CHANGELOG y verifica. Por eso
un cambio del kit nunca rompe a un sistema en producción sin aviso.

---

## 9. Antes de dar algo por terminado

```bash
npm run verificar     # tokens, fin de línea, literales, build, humo y prueba de la herramienta
npm run contrast      # WCAG AA de los tokens
npm run ladle:build   # el catálogo compila
```

`verificar` incluye la prueba de la herramienta `bin/` (`npm run cli`), que monta un
proyecto de ejemplo y comprueba `init`, `doctor` y `upgrade`. Si cambias lo que
`doctor` comprueba —orden de estilos, imports, nombres obsoletos—, actualiza esa prueba.

Ni el build ni las pruebas de humo dicen que algo *se vea bien*. Eso solo se
comprueba mirándolo: `npm run ladle:serve`, en claro y en oscuro. Lo que no
puedas verificar sin abrir el navegador, dilo explícitamente en lugar de
afirmarlo.
