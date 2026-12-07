/* Prueba de humo del paquete ya compilado.

   No comprueba el código fuente: importa `dist/`, que es lo que recibe quien
   instala, y monta cada componente. Así se detecta lo que un build correcto no
   ve —un import que no exporta lo que se le pide, un componente que lee una
   propiedad de undefined— y además se verifica que el compilado es importable
   tal cual, sin Vite ni configuración.

     node scripts/humo.mjs   (después de `npm run build`) */

import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import * as kit from '../dist/index.js';
import * as landing from '../dist/landing.js';

const CASOS = [
  ['Button', { children: 'Aceptar' }],
  ['Button', { tone: 'link', children: 'Abrir' }],
  ['Button', { tone: 'danger', size: 'sm', icon: 'sh-close', children: 'Eliminar' }],
  ['IconButton', { icon: 'sh-eye', 'aria-label': 'Ver' }],
  ['Input', { label: 'Campo' }],
  ['Input', { label: 'Clave', kind: 'password', autoComplete: 'current-password', error: 'Requerida', hint: 'Mínimo 10' }],
  ['Input', { label: 'Lista', kind: 'select', options: [{ value: 'a', label: 'A' }] }],
  ['Input', { label: 'Monto', kind: 'number', disabled: true }],
  ['Input', { label: 'Hora', kind: 'time', value: '08:00', onChange: () => {} }],
  ['Input', { label: 'Mes', kind: 'month', value: '2026-11', onChange: () => {} }],
  ['Input', { label: 'Observaciones', kind: 'textarea', value: 'Hola', onChange: () => {}, maxLength: 500, autoGrow: true }],
  ['Combobox', { label: 'Institución', options: [{ value: 1, label: 'Hospital' }, 'Universidad'], value: 1, onChange: () => {}, clearable: true }],
  ['Combobox', { label: 'Línea', groups: [{ label: 'Salud', options: [{ value: 'a', label: 'A' }] }], value: null, error: 'Requerido', hint: 'Elige una' }],
  ['MultiCombobox', { label: 'Coinvestigadores', options: [{ value: 1, label: 'Ana' }, { value: 2, label: 'Luis' }], value: [1, 3], valueLabel: (v) => `Persona ${v}`, onChange: () => {}, max: 5 }],
  ['RadioCards', { label: 'Tipo', options: [{ value: 'n', label: 'Nuevo', description: 'Primera vez', icon: 'sh-doc' }, { value: 'e', label: 'Enmienda', disabled: true }], value: 'n', onChange: () => {} }],
  ['RadioCards', { label: 'Tipo', options: [{ value: 'n', label: 'Nuevo' }], error: 'Elige uno' }],
  ['FileInput', { label: 'Foto', accept: 'image/*', maxSize: 2000000, hint: 'JPG o PNG' }],
  ['DateField', { label: 'Fecha de registro', value: '2026-12-06', onChange: () => {}, min: '2026-01-01' }],
  ['DateField', { label: 'Fecha', value: '', error: 'Requerida' }],
  ['ToastHost', {}],
  ['CompactSelect', { 'aria-label': 'Año', options: ['2026'] }],
  ['Checkbox', { label: 'Incluir', checked: true, onChange: () => {} }],
  ['NumberCell', { 'aria-label': 'Atenciones', value: 4.5, onChange: () => {} }],
  ['Badge', { label: 'Activo', tone: 'ok' }],
  ['Card', { title: 'Sección', children: 'x' }],
  ['Card', { title: 'Subsección', headingLevel: 3, children: 'x' }],
  ['Card', { title: 'Mis protocolos', href: '/protocolos', children: 'x' }],
  ['Card', { title: 'Abrir', onOpen: () => {}, children: 'x' }],
  ['Card', { title: 'Banda', icon: 'sh-calendar', meta: 'Vencido', actions: 'Acción', wide: true, children: 'x' }],
  ['Mosaic', { children: 'x' }],
  ['Stack', { direction: 'row', gap: 3, align: 'center', justify: 'between', wrap: true, children: 'x' }],
  ['Grid', { min: 200, gap: 5, children: 'x' }],
  ['Grid', { columns: 3, children: 'x' }],
  ['HrlLogo', {}],
  ['HrlLogo', { variant: 'mark', width: 48 }],
  ['Mascot', {}],
  ['Mascot', { state: 'problem', size: 'lg', mouth: false, label: 'Hay errores' }],
  ['Mascot', { state: 'thinking', size: 120, interactive: true, onReact: () => {} }],
  ['LoginScreen', { systemName: 'Sistema de prueba', onSubmit: async () => {} }],
  ['LoginScreen', { backdrop: 'none', onSubmit: async () => {} }],
  ['ChangePasswordScreen', { onSubmit: async () => {} }],
  ['ChangePasswordScreen', { onSubmit: async () => {}, rules: [{ label: '10 caracteres', test: (v) => v.length >= 10 }] }],
  ['AuthScreen', { systemName: 'OADI', title: 'Recuperar contraseña', intro: 'Te enviaremos un enlace.', children: 'x', footer: 'Volver' }],
  ['PasswordRules', { rules: [{ label: 'Una mayúscula', test: (v) => /[A-Z]/.test(v) }], value: 'Abc' }],
  ['StatCard', { label: 'KPI', value: '10', severity: 'nodata', info: 'Qué mide' }],
  ['Alert', { tone: 'warning', title: 'Atención', children: 'x' }],

  ['Tooltip', { body: 'Explicación', children: 'x' }],
  ['TruncatedText', { text: 'Un texto largo', width: 200, label: 'Detalle' }],
  ['Tabs', { tabs: [{ key: 'a', label: 'A', icon: 'sh-gear' }], active: 'a', onChange: () => {} }],
  ['DropdownMenu', { trigger: 'x', items: [{ id: '1', label: 'Editar', onSelect: () => {} }] }],
  ['Steps', { steps: [{ key: 'a', title: 'Paso', note: 'faltan 2', status: 'partial' }], active: 'a', onChange: () => {} }],
  ['ProgressSteps', { steps: [{ key: 'a', title: 'Subir', status: 'ok' }, { key: 'b', title: 'Revisar', note: '2 errores', status: 'error' }], active: 'b' }],
  ['SelectionStrip', { items: [{ key: '1', title: '1', subtitle: 'L', marked: true }], active: '1', onChange: () => {} }],
  ['Calendar', { year: 2026, month: 9, selected: 3, onSelect: () => {}, statusOf: (d) => (d % 3 ? 'empty' : 'full') }],
  ['Avatar', { name: 'Ana María Torres' }],
  ['Avatar', { name: 'Ana María Torres', src: '/foto.jpg', size: 'lg' }],
  ['Avatar', { name: '', size: 'lg', tone: 'ok', label: 'Con disponibilidad' }],
  ['CapacityMeter', { label: 'Cupos', total: 20, unit: 'cupos', segments: [{ key: 'a', label: 'Ocupados', value: 12 }, { key: 'b', label: 'Otro origen', value: 3, tone: 'violet' }] }],
  ['CapacityMeter', { label: 'Cupos', total: null, segments: [{ key: 'a', label: 'Ocupados', value: 2 }] }],
  ['CapacityMeter', { label: 'Cupos', total: 4, compact: true, segments: [{ key: 'a', label: 'Ocupados', value: 6 }] }],
  ['SlotGrid', { label: 'Cupos', slots: [] }],
  ['SlotGrid', { label: 'Cupos', selected: 'b', onSelect: () => {}, slots: [{ key: 'a', time: '08:00', status: 'taken', note: 'Nuevo' }, { key: 'b', time: '08:20', status: 'free', extra: true }, { key: 'c', time: '08:40', status: 'held' }, { key: 'd', time: '09:00', status: 'blocked' }, { key: 'e', time: '07:40', status: 'past' }] }],
  ['ScheduleGrid', { label: 'Rol', rowHeader: 'Persona', columns: [{ key: '1', label: '1', sublabel: 'lu' }, { key: '2', label: '2', sublabel: 'do', muted: true }], rows: [{ key: 'r', title: 'Persona 1', subtitle: 'Área' }], entriesOf: (r, c) => (c.key === '1' ? [{ key: 'x', label: 'M', tone: 'ok', onSelect: () => {} }, { key: 'y', label: 'T', tone: 'violet', outline: true }] : []), legend: [{ label: 'Publicado', tone: 'ok' }] }],
  ['ScheduleGrid', { label: 'Rol', columns: [{ key: '1', label: '1' }], rows: [] }],
  ['DayTimeline', { label: 'Salas', now: '10:30', rows: [{ key: 's1', title: 'Sala 1', subtitle: 'Piso 2', blocks: [{ key: 'a', start: '08:00', end: '12:00', label: 'Persona 1', tone: 'ok', onSelect: () => {} }, { key: 'b', start: '09:00', end: '10:00', label: 'Persona 2', outline: true }, { key: 'c', start: '19:00', end: '22:00', label: 'Fuera de eje' }] }, { key: 's2', title: 'Sala 2', blocks: [] }], legend: [{ label: 'Publicado', tone: 'ok' }] }],
  ['DayTimeline', { label: 'Salas', rows: [] }],
  ['EmptyState', { title: 'Sin datos', body: 'x' }],
  ['Spinner', { text: 'Cargando…' }],
  ['Skeleton', {}],
  ['SkeletonRows', { rows: 2, columns: 3 }],
  ['Timeline', { title: 'Historial', items: [{ key: 'a', date: '2026-01-01', title: 'Evento' }] }],
  ['Pagination', { page: 1, totalPages: 3, totalItems: 30, onChange: () => {} }],
  ['DataTable', { columns: [{ key: 'a', label: 'A', group: 'SIS' }], rows: [{ a: 1 }] }],
  ['PaginatedTable', { columns: [{ key: 'a', label: 'A' }], rows: [{ a: 1 }] }],
  ['GaugeArc', { value: 42, color: 'var(--success)' }],
  ['GaugeArc', { value: null, color: 'var(--success)' }],
  ['Sparkline', { values: [1, 2, 3], color: 'var(--accent)' }],
  ['StackedBars', { labels: ['ene'], series: [{ name: 'S', color: 'var(--accent)', values: [1] }] }],
  ['SeriesBars', { points: [{ label: 'ene', value: 3 }, { label: 'feb', value: null }] }],
  ['Funnel', { stages: [{ name: 'A', value: 10, color: 'var(--accent)' }] }],
  ['Ranking', { rows: [{ name: 'A', value: 1, color: 'var(--accent)' }] }],
  ['SplitBar', { value: 1, total: 2, color: 'var(--accent)' }],
  ['PageHeader', { title: 'Vista' }],
  ['PageBanner', { title: 'Vista' }],
  ['Switch', { label: 'Subrayar enlaces', checked: true, onChange: () => {} }],
  ['SegmentedControl', { label: 'Contraste', options: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }], value: 'b', onChange: () => {} }],
  ['PageBanner', { title: 'Portada', description: 'Hoy', clock: true, mascot: 'idle', status: { icon: 'sh-clock', label: 'Pendiente', detail: 'Hasta el 5', tone: 'warning' } }],
  ['FilterBar', { children: 'x' }],
  ['MascotAlert', { title: 'El reporte de septiembre vence hoy', tone: 'warning', state: 'thinking', label: 'Vence hoy', children: 'Último día del plazo.' }],
  ['PageTabs', { tabs: [{ key: 'a', label: 'A' }, { key: 'b', label: 'B' }], active: 'a', onChange: () => {} }],
  ['IconSprite', {}],
  ['Icon', { name: 'sh-ok' }],
];

/* Dialog, DetailDialog, Drawer y Toast se montan con createPortal en document.body,
   que en Node no existe: no se pueden renderizar aquí sin traer un DOM falso,
   y un DOM falso taparía los errores que esta prueba busca. De ellos se
   comprueba que el paquete los exporta; su render lo cubre la prueba de humo
   de la aplicación, que corre con el cargador de Vite. */
const PORTALES = ['Dialog', 'DetailDialog', 'Drawer', 'CommandPalette', 'Toast'];

/* En SSR no hay almacenamiento; sin esto fallaría por el entorno y no por un
   defecto del componente. */
globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };

let fallos = 0;
for (const [nombre, props] of CASOS) {
  try {
    const Componente = kit[nombre];
    if (!Componente) throw new Error('el paquete no exporta ' + nombre);
    renderToString(createElement(Componente, props));
    console.log(`  ok   ${nombre}(${Object.keys(props).join(', ') || '—'})`);
  } catch (e) {
    fallos += 1;
    console.log(`  FALLA ${nombre}\n        ${e.message.split('\n')[0]}`);
  }
}

for (const nombre of PORTALES) {
  if (typeof kit[nombre] === 'function') {
    console.log(`  ok   ${nombre} (solo export: usa portal y necesita DOM)`);
  } else {
    fallos += 1;
    console.log(`  FALLA ${nombre}: el paquete no lo exporta`);
  }
}

/* Nombres en español que la API tuvo antes de pasar a inglés: tienen que seguir
   funcionando hasta la próxima versión mayor, y el registro no puede volver a
   tener un icono sin su <symbol> (un renombrado a medias se ve en blanco, no
   revienta el render). */
const sprite = renderToString(createElement(kit.IconSprite));
const html = (nombre, props) => renderToString(createElement(kit[nombre], props));
const ASERCIONES = [
  ['todo icono del registro tiene su <symbol>', () => kit.ICONS.every((n) => sprite.includes(`id="${n}"`))],
  ['todo alias apunta a un icono registrado', () => Object.values(kit.ICON_ALIASES).every((n) => kit.ICONS.includes(n))],
  ['ningún alias sigue en el registro', () => kit.ICONS.every((n) => !(n in kit.ICON_ALIASES))],
  ['Icon con nombre obsoleto resuelve al nuevo', () => html('Icon', { name: 'sh-pastilla' }).includes('#sh-pill')],
  ['Icon con nombre nuevo', () => html('Icon', { name: 'sh-pill' }).includes('#sh-pill')],
  ['AppShell con linkComponent lo usa en el menú con href', () => { const Enl = ({ href, children, ...p }) => createElement('a', { ...p, href, 'data-router': '' }, children); return html('AppShell', { navItems: [{ id: 'a', label: 'Inicio', icon: 'sh-home', href: '/inicio' }], title: 'x', linkComponent: Enl }).includes('data-router=""'); }],
  ['PageHeader con linkComponent lo usa en las migas', () => { const Enl = ({ href, children }) => createElement('a', { href, 'data-router': '' }, children); return html('PageHeader', { title: 'x', breadcrumbs: [{ label: 'Inicio', href: '/' }], linkComponent: Enl }).includes('data-router=""'); }],
  ['Steps: un paso con disabled no se puede elegir y review dibuja el ojo', () => { const h = html('Steps', { steps: [{ key: 'a', title: 'A', status: 'ok' }, { key: 'b', title: 'B', status: 'review', disabled: true }], active: 'a', summary: true }); return h.includes('disabled=""') && h.includes('#sh-eye') && h.includes('Paso 1 de 2 · 1 completo'); }],
  ['Card con href: el título es el enlace', () => /<h2[^>]*><a[^>]*href="\/p"/.test(html('Card', { title: 'T', href: '/p' }))],
  ['PasswordRules dice con texto si cada regla se cumple', () => { const h = html('PasswordRules', { rules: [{ label: 'A', test: () => true }, { label: 'B', test: () => false }], value: 'x' }); return h.includes('(cumple)') && h.includes('(falta)'); }],
  ['Input kind="textarea" dibuja un <textarea> con su contador asociado', () => { const h = html('Input', { label: 'Obs', kind: 'textarea', value: 'abc', maxLength: 10, onChange: () => {} }); const id = h.match(/id="([^"]+-contador)"/)?.[1]; return h.includes('<textarea') && h.includes('3 / 10') && Boolean(id) && h.includes(`aria-describedby="${id}"`); }],
  ['Combobox: el campo es un botón que abre una lista y se nombra con su etiqueta y su valor', () => { const h = html('Combobox', { label: 'Institución', options: [{ value: 1, label: 'Hospital' }], value: 1 }); return /<button[^>]*aria-haspopup="listbox"/.test(h) && h.includes('Hospital') && /aria-labelledby="[^"]+-etiqueta [^"]+-valor"/.test(h); }],
  ['MultiCombobox: una ficha por elegido, cada una con su botón para quitarla', () => { const h = html('MultiCombobox', { label: 'Personas', options: [{ value: 1, label: 'Ana' }, { value: 2, label: 'Luis' }], value: [1, 2] }); return h.includes('aria-label="Quitar Ana"') && h.includes('aria-label="Quitar Luis"') && h.includes('2 seleccionados'); }],
  ['RadioCards: grupo de radios con un solo punto de tabulación', () => { const h = html('RadioCards', { label: 'Tipo', options: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }], value: 'b' }); return h.includes('role="radiogroup"') && (h.match(/tabindex="0"/g) ?? []).length === 1 && h.includes('aria-checked="true"'); }],
  ['DateField muestra la fecha ISO como dd/mm/aaaa', () => html('DateField', { label: 'Fecha', value: '2026-12-06' }).includes('value="06/12/2026"')],
  ['toast expone success, error, info, warning y dismiss', () => ['success', 'error', 'info', 'warning', 'dismiss'].every((k) => typeof kit.toast[k] === 'function')],
  ['CommandPalette cerrada no dibuja nada (sin DOM no se abre)', () => html('CommandPalette', { open: false, items: [] }) === ''],
  ['COMMAND_SHORTCUT y useCommandShortcut existen', () => typeof kit.COMMAND_SHORTCUT === 'string' && typeof kit.useCommandShortcut === 'function'],
  ['IconButton tone="action"', () => html('IconButton', { icon: 'sh-eye', 'aria-label': 'Ver', tone: 'action' }).includes('hrl-accion')],
  ['IconButton tone="accion" (obsoleto)', () => html('IconButton', { icon: 'sh-eye', 'aria-label': 'Ver', tone: 'accion' }).includes('hrl-accion')],
  ['IconButton por defecto no es de acción', () => !html('IconButton', { icon: 'sh-eye', 'aria-label': 'Ver' }).includes('hrl-accion')],
  ['la fachada sigue la hora: 5→amanecer, 9→mañana, 14→tarde, 18→atardecer, 20→noche iluminada, 23 y 3→noche',
    () => [[5, 'dawn'], [9, 'morning'], [14, 'afternoon'], [18, 'dusk'], [20, 'lit-night'], [23, 'night'], [3, 'night']].every(([h, f]) => kit.backdropForHour(h) === f)],
  ['los seis fondos del login existen como clase', () => kit.LOGIN_BACKDROPS.length === 6],
  ['LoginScreen con fondo fijo pinta esa fachada', () => html('LoginScreen', { backdrop: 'dusk', onSubmit: () => {} }).includes('hrl-login--dusk')],
  ['LoginScreen con backdrop="none" no pinta ninguna', () => !html('LoginScreen', { backdrop: 'none', onSubmit: () => {} }).includes('hrl-login--')],
  ['LoginScreen con remember dibuja la casilla entre la contraseña y el botón, con su ayuda', () => { const h = html('LoginScreen', { onSubmit: () => {}, remember: { label: 'Mantener la sesión iniciada', hint: 'No la marque en una computadora compartida.' } }); return h.includes('hrl-login__recordar') && h.includes('Mantener la sesión iniciada') && h.includes('computadora compartida') && h.indexOf('hrl-login__recordar') < h.indexOf('hrl-login__enviar'); }],
  ['LoginScreen sin remember no dibuja la casilla', () => !html('LoginScreen', { onSubmit: () => {} }).includes('hrl-login__recordar')],
  ['SeriesBars rotula todos los meses mientras no se ha medido el ancho', () => { const h = html('SeriesBars', { points: [{ label: 'Ene', value: 1 }, { label: 'Feb', value: 2 }, { label: 'Mar', value: 3 }] }); return (h.match(/hrl-barras__etiqueta/g) ?? []).length === 3 && !h.includes('hrl-barras__etiqueta--oculta'); }],
  ['StatCard mide su ancho para que la cifra no pase bajo su tendencia', () => { const css = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8'); return css.includes('.hrl-stat { container-type: inline-size;') && css.includes('@container (max-width: 330px)'); }],
  ['Calendar agrupa sus días en filas (role=row), una por semana', () => { const h = html('Calendar', { year: 2026, month: 9, selected: 3, onSelect: () => {} }); return (h.match(/role="row"/g) ?? []).length >= 5 && !/role="grid"[^>]*>\s*<button/.test(h); }],
  ['Input de contraseña se nombra solo con su etiqueta, no con el botón del ojo', () => { const h = html('Input', { label: 'Clave', kind: 'password' }); const id = h.match(/aria-labelledby="([^"]+)"/)?.[1]; return Boolean(id) && h.includes(`id="${id}"`); }],
  ['DropdownMenu pone aria-haspopup en el botón que lo abre, no en un span', () => { const h = html('DropdownMenu', { trigger: createElement('button', { type: 'button' }, 'Abrir'), items: [{ id: '1', label: 'Editar', onSelect: () => {} }] }); return /<button[^>]*aria-haspopup="menu"/.test(h) && !/<span[^>]*aria-haspopup/.test(h); }],
  ['LoginScreen lleva el logo y el nombre del sistema', () => { const h = html('LoginScreen', { systemName: 'Mi sistema', onSubmit: () => {} }); return h.includes('hrl-logo') && h.includes('Mi sistema'); }],
  ['ChangePasswordScreen pide tres contraseñas', () => (html('ChangePasswordScreen', { onSubmit: () => {} }).match(/type="password"/g) || []).length === 3],
  ['Stack: la separación sale de la escala de espaciado', () => html('Stack', { gap: 5 }).includes('var(--space-5)')],
  ['Grid: sin columns reparte con auto-fill', () => html('Grid', { min: 200 }).includes('auto-fill')],
  ['HrlLogo tiene texto alternativo', () => html('HrlLogo', {}).includes('aria-label="Hospital Regional de Loreto"')],
  ['AppShell sin logo dibuja el del hospital', () => html('AppShell', { navItems: [], title: 'x' }).includes('hrl-logo')],
  ['AppShell con logo={null} no dibuja ninguno', () => !html('AppShell', { navItems: [], title: 'x', logo: null }).includes('hrl-logo')],
  ['AppShell trae en el perfil las preferencias (se dibuja cerrado, sin lanzar)', () => html('AppShell', { navItems: [], title: 'x', preferencesKey: 'k' }).includes('hrl-shell')],
  ['SegmentedControl es un grupo de radios con el elegido marcado', () => {
    const h = html('SegmentedControl', { label: 'Tamaño', options: [{ value: 1, label: 'A' }, { value: 2, label: 'B' }], value: 2 });
    return h.includes('role="radiogroup"') && h.includes('aria-checked="true"') && (h.match(/tabindex="0"/g) ?? []).length === 1;
  }],
  ['las preferencias descartan solo el valor desconocido', () => {
    const guardado = JSON.stringify({ contrast: 'high', textScale: 9, underlineLinks: 'si' });
    globalThis.localStorage = { getItem: () => guardado, setItem: () => {}, removeItem: () => {} };
    const p = kit.readPreferences('k');
    globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
    return p.contrast === 'high' && p.textScale === 1 && p.underlineLinks === false;
  }],
  ['un JSON roto vuelve a las preferencias por defecto', () => {
    globalThis.localStorage = { getItem: () => '{roto', setItem: () => {}, removeItem: () => {} };
    const p = kit.readPreferences('k');
    globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
    return JSON.stringify(p) === JSON.stringify(kit.PREFERENCE_DEFAULTS);
  }],
  /* 1.11.0: la cabecera es PageHeader al principio del contenido, con el
     estado del `banner` en su franja; la banda verde ya no se dibuja. */
  ['AppShell con banner dibuja la cabecera nueva con su estado, sin la banda', () => {
    const h = html('AppShell', { navItems: [], title: 'x', banner: { status: { label: 'Pendiente' } } });
    return h.includes('hrl-pagehead') && h.includes('Pendiente') && !h.includes('hrl-banda');
  }],
  ['AppShell pone el perfil al pie del menú y no en la barra', () => {
    const h = html('AppShell', { navItems: [], title: 'x', user: { name: 'Ana Ruiz', role: 'Jefatura' } });
    return h.includes('hrl-cuenta') && h.includes('Ana Ruiz') && !h.includes('hrl-avatar"');
  }],
  ['AppShell dibuja las vistas al centro con la activa marcada', () => {
    const tabs = { items: [{ id: 'a', label: 'Uno' }, { id: 'b', label: 'Dos' }], active: 'b' };
    const h = html('AppShell', { navItems: [], title: 'x', tabs });
    return h.includes('hrl-vistas') && /aria-current="page"[^>]*>Dos</.test(h);
  }],
  ['AppShell con primaryAction dibuja el botón principal con su nombre', () => {
    const h = html('AppShell', { navItems: [], title: 'x', primaryAction: { label: 'Nuevo registro', onClick: () => {} } });
    return h.includes('hrl-barra-boton--primario') && h.includes('aria-label="Nuevo registro"');
  }],
  ['la cuenta tiene un solo botón, el de cerrar sesión, con su nombre', () => {
    const h = html('AppShell', { navItems: [], title: 'x', user: { name: 'Ana' }, onSignOut: () => {} });
    return h.includes('aria-label="Cerrar sesión"') && !h.includes('hrl-cuenta--menu');
  }],
  ['StatCard con tendencia dibuja una barra por periodo y marca el hueco', () => {
    const h = html('StatCard', { label: 'X', value: '3', trend: { label: 'Seis meses', points: [{ label: 'Ene', value: 2 }, { label: 'Feb', value: null }, { label: 'Mar', value: 3 }] } });
    return (h.match(/<rect/g) ?? []).length === 2 && h.includes('hrl-stat__tendencia-hueco') && h.includes('Feb sin dato');
  }],
  ['MascotAlert dice su etiqueta, su título y lleva a Dr. Mochi', () => {
    const h = html('MascotAlert', { title: 'Vence hoy', label: 'Plazo', tone: 'warning', state: 'thinking' });
    return h.includes('hrl-mochi-aviso--warning') && h.includes('hrl-mascota') && h.includes('Vence hoy') && h.includes('aria-labelledby');
  }],
  ['AppShell deja el centro de la barra libre para PageTabs y el engranaje abre la personalización', () => {
    const h = html('AppShell', { navItems: [], title: 'x', user: { name: 'Ana' } });
    return h.includes('id="hrl-vistas-pagina"') && h.includes('aria-label="Personalización"');
  }],
  ['la ruta va encima del título', () => {
    const h = html('PageHeader', { title: 'Vista', breadcrumbs: [{ label: 'Oficina' }] });
    return h.indexOf('hrl-migas') < h.indexOf('<h1');
  }],
  ['los iconos son de relleno: el sprite no dibuja ningún trazo', () => {
    const h = html('IconSprite', {});
    return !/stroke/.test(h) && h.includes('fill-rule="evenodd"');
  }],
  ['Input con autoFocus lo declara', () => html('Input', { label: 'X', autoFocus: true }).length > 0],
];
for (const [nombre, prueba] of ASERCIONES) {
  let ok = false;
  try { ok = prueba(); } catch (e) { console.log(`  FALLA ${nombre}\n        ${e.message.split('\n')[0]}`); }
  if (ok) console.log(`  ok   ${nombre}`);
  else { fallos += 1; console.log(`  FALLA ${nombre}`); }
}

/* El barril tiene que exportar todo lo que documenta el catálogo: un export
   que se olvida al renombrar no lo detecta ningún build. */
const esperados = ['Button', 'Input', 'DataTable', 'AppShell', 'PageActions', 'usePagination',
  'useExitAnimation', 'useExpandedRows', 'ICON_ALIASES', 'DEPRECATED', 'useFloatingTip', 'readTheme', 'applyTheme',
  'memoize', 'invalidate', 'sortRows', 'nextSort', 'variants', 'cx', 'preset', 'token', 'ICONS',
  'Stack', 'Grid', 'HrlLogo', 'LoginScreen', 'ChangePasswordScreen', 'backdropForHour', 'LOGIN_BACKDROPS',
  'readPreferences', 'applyPreferences', 'usePreferences', 'PREFERENCE_DEFAULTS', 'Switch', 'SegmentedControl'];
const faltan = esperados.filter((n) => !(n in kit));
if (faltan.length) {
  fallos += 1;
  console.log(`  FALLA barril: no exporta ${faltan.join(', ')}`);
}

/* Módulo landing (2.2.0): se importa de '@hrl/core-ui/landing', no del barril
   principal. Se renderiza igual que el resto y se comprueba lo que promete. */
const pag = (nombre, props) => renderToString(createElement(landing[nombre], props));
const LANDING = [
  ['el barril principal no trae la portada (va en su propio módulo)', () => !('PublicShell' in kit) && !('Hero' in kit)],
  ['PublicShell: raíz hrl-nuevo hrl-publico, saltar al contenido, logo y main con su id', () => {
    const h = pag('PublicShell', { brand: 'OADI', links: [{ href: '#equipo', label: 'Equipo' }], cta: { label: 'Ingresar', href: '/login' }, footer: { legal: '© HRL' }, children: 'x' });
    return h.includes('hrl-nuevo hrl-publico') && h.includes('hrl-saltar') && h.includes(`href="#${landing.ID_CONTENIDO_PUBLICO}"`) && h.includes(`<main id="${landing.ID_CONTENIDO_PUBLICO}"`) && h.includes('hrl-logo') && h.includes('Ingresar') && h.includes('© HRL');
  }],
  ['PublicShell: el menú del teléfono es un botón con aria-expanded que controla su lista', () => {
    const h = pag('PublicShell', { links: [{ href: '#a', label: 'A' }], children: 'x' });
    const id = h.match(/aria-controls="([^"]+)"/)?.[1];
    return /aria-expanded="false"/.test(h) && Boolean(id) && h.includes(`id="${id}"`);
  }],
  ['PublicShell sin anclas no dibuja menú', () => !pag('PublicShell', { children: 'x' }).includes('aria-expanded')],
  ['Hero: h1 nombrado, banda con ondas por defecto', () => { const h = pag('Hero', { title: 'Investigación', actions: 'x' }); return h.includes('<h1 id="inicio-titulo"') && h.includes('aria-labelledby="inicio-titulo"') && h.includes('hrl-hero--banda') && h.includes('hrl-banda__ondas'); }],
  ['Hero con una fachada fija la pinta, sin ondas', () => { const h = pag('Hero', { title: 'x', backdrop: 'dusk' }); return h.includes('hrl-hero--fachada') && h.includes('hrl-hero--dusk') && !h.includes('hrl-banda__ondas'); }],
  ['Hero con mascot dibuja a Dr. Mochi al lado', () => pag('Hero', { title: 'x', mascot: 'done' }).includes('hrl-mascota')],
  ['Section: ancla, h2 y aria-labelledby; tone="band" en franja', () => { const h = pag('Section', { id: 'equipo', title: 'Equipo', tone: 'band', children: 'x' }); return h.includes('id="equipo"') && h.includes('<h2 id="equipo-titulo"') && h.includes('aria-labelledby="equipo-titulo"') && h.includes('hrl-publico__seccion--franja'); }],
  ['ProcessSteps es una lista ordenada y dice «Paso n» al lector', () => { const h = pag('ProcessSteps', { steps: [{ title: 'Registrar' }, { title: 'Revisar' }] }); return h.startsWith('<ol') && (h.match(/<li/g) ?? []).length === 2 && h.includes('Paso 2: '); }],
  ['PersonCard sin foto muestra las iniciales sin el título', () => pag('PersonCard', { name: 'Dra. Ana María Torres', role: 'Jefa' }).includes('>AT<')],
  ['PersonCard con foto: imagen decorativa (el nombre ya está escrito)', () => pag('PersonCard', { name: 'Ana', photo: '/a.jpg' }).includes('alt=""')],
  ['PeopleCarousel nombra el carrusel y numera sus elementos', () => { const h = pag('PeopleCarousel', { label: 'Equipo', children: [createElement('span', { key: 'a' }, 'a'), createElement('span', { key: 'b' }, 'b')] }); return h.includes('aria-roledescription="carrusel"') && h.includes('aria-label="Equipo"') && h.includes('aria-label="2 de 2"'); }],
  ['DocumentList: cada documento es un enlace con su tipo y peso', () => { const h = pag('DocumentList', { items: [{ title: 'Reglamento', href: '/r.pdf', format: 'PDF', size: '1,2 MB', download: true }] }); return h.includes('href="/r.pdf"') && h.includes('PDF · 1,2 MB') && h.includes('download=""'); }],
  ['DocumentList vacío lo dice', () => pag('DocumentList', { items: [] }).includes('Todavía no hay documentos')],
  ['landing.css trae los tokens públicos generados', () => { const css = readFileSync(new URL('../landing.css', import.meta.url), 'utf8'); return css.includes('--text-display:') && css.includes('--container-public:') && css.includes('/* fin de los tokens públicos */'); }],
];
for (const [nombre, prueba] of LANDING) {
  let ok = false;
  try { ok = prueba(); } catch (e) { console.log(`  FALLA ${nombre}\n        ${e.message.split('\n')[0]}`); }
  if (ok) console.log(`  ok   landing · ${nombre}`);
  else { fallos += 1; console.log(`  FALLA landing · ${nombre}`); }
}

/* Los tipos declaran exactamente lo que exporta cada punto de entrada
   (index.d.ts el barril, landing.d.ts el módulo landing): un componente nuevo
   sin declarar, o un tipo de algo que ya no existe, falla. */
for (const [archivo, modulo] of [['index.d.ts', kit], ['landing.d.ts', landing]]) {
  const dts = readFileSync(new URL(`../${archivo}`, import.meta.url), 'utf8');
  const declarados = new Set([...dts.matchAll(/^export (?:function|const) (\w+)/gm)].map((m) => m[1]));
  const exportados = Object.keys(modulo);
  const sinTipo = exportados.filter((n) => !declarados.has(n));
  const sobran = [...declarados].filter((n) => !exportados.includes(n));
  if (sinTipo.length || sobran.length) {
    fallos += 1;
    if (sinTipo.length) console.log(`  FALLA ${archivo} no declara: ${sinTipo.join(', ')}`);
    if (sobran.length) console.log(`  FALLA ${archivo} declara lo que el paquete no exporta: ${sobran.join(', ')}`);
  } else {
    console.log(`  ok   ${archivo} declara los ${exportados.length} exports, ni uno más`);
  }
}

console.log(`\n${fallos === 0 ? 'Sin fallos.' : `${fallos} fallo(s).`}`);
process.exit(fallos === 0 ? 0 : 1);
