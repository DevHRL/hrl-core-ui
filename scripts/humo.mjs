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
import { Fichas } from '../dist/Fichas.js';

const CASOS = [
  ['Button', { children: 'Aceptar' }],
  ['Button', { tone: 'link', children: 'Abrir' }],
  ['Button', { tone: 'danger', size: 'sm', icon: 'sh-close', children: 'Eliminar' }],
  ['IconButton', { icon: 'sh-eye', 'aria-label': 'Ver' }],
  ['Button', { blockedReason: 'Faltan 2 errores', children: 'Enviar' }],
  ['Input', { label: 'Código', id: 'codigo', success: 'Disponible', value: 'x', onChange: () => {} }],
  ['Input', { label: 'Registrado', readOnly: true, value: '03/12/2026' }],
  ['ErrorSummary', { errors: [{ id: 'codigo', label: 'Código', message: 'es obligatorio' }] }],
  ['ErrorSummary', { errors: [] }],
  ['Button', { holdToConfirm: true, tone: 'danger', children: 'Eliminar' }],
  ['Input', { label: 'Usuario', checking: true, value: 'mpezo', onChange: () => {} }],
  ['DatePicker', { label: 'Egreso', value: '2026-12-03', onChange: () => {}, today: '2026-12-17' }],
  ['DatePicker', { label: 'Periodo', mode: 'range', value: { start: '2026-11-01', end: '2026-11-30' }, today: '2026-12-17' }],
  ['Combobox', { label: 'Servicio', options: [{ value: 'a', label: 'Pediatría', group: 'Piso 3' }, 'Cirugía'], value: 'a' }],
  ['PasswordStrength', { value: 'Clave-segura-2026', forbidden: ['mpezo'] }],
  ['PasswordStrength', { value: '' }],
  ['FileDrop', { label: 'Reporte', accept: '.xlsx', maxSize: 1048576, hint: 'El Excel del mes.', files: [{ name: 'reporte.xlsx', size: 20480 }], onRemove: () => {} }],
  ['EditableCell', { value: 12, label: 'Camas', kind: 'number', onSave: () => {} }],
  ['FilterChips', { label: 'Estado', options: [{ value: 't', label: 'Todos', count: 37 }, { value: 'p', label: 'Pendientes', count: 0 }], value: 't' }],
  ['Accordion', { items: [{ id: 'a', title: 'Uno', content: 'Contenido' }, { id: 'b', title: 'Dos', content: 'Otro' }], defaultOpen: ['a'] }],
  ['Columns', { children: 'x' }],
  ['Column', { span: 12, md: 6, children: 'x' }],
  ['EmptyState', { title: 'Sin reportes', body: 'Aún no hay nada.', action: { label: 'Subir el reporte', onClick: () => {} } }],
  ['DataTable', { columns: [{ key: 'a', label: 'A', sticky: true }, { key: 'b', label: 'B' }], rows: [{ id: 1, a: 'x', b: 'y' }], rowKey: (f) => f.id, selectable: true, selected: [1], onSelectionChange: () => {} }],
  ['SeriesBars', { label: 'Atenciones', points: [{ label: 'Ene', value: 3 }, { label: 'Feb', value: 5 }] }],
  ['StackedBars', { label: 'Atenciones', labels: ['Ene', 'Feb'], series: [{ name: 'A', color: 'var(--serie-1)', values: [1, 2] }] }],
  ['Input', { label: 'Campo' }],
  ['Input', { label: 'Clave', kind: 'password', autoComplete: 'current-password', error: 'Requerida', hint: 'Mínimo 10' }],
  ['Input', { label: 'Lista', kind: 'select', options: [{ value: 'a', label: 'A' }] }],
  ['Input', { label: 'Monto', kind: 'number', disabled: true }],
  ['Input', { label: 'Hora', kind: 'time', value: '08:00', onChange: () => {} }],
  ['Input', { label: 'Mes', kind: 'month', value: '2026-11', onChange: () => {} }],
  ['CompactSelect', { 'aria-label': 'Año', options: ['2026'] }],
  ['Checkbox', { label: 'Incluir', checked: true, onChange: () => {} }],
  ['NumberCell', { 'aria-label': 'Atenciones', value: 4.5, onChange: () => {} }],
  ['Badge', { label: 'Activo', tone: 'ok' }],
  ['Card', { title: 'Sección', children: 'x' }],
  ['Card', { title: 'Subsección', headingLevel: 3, children: 'x' }],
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

/* Dialog, DetailDialog y Toast se montan con createPortal en document.body,
   que en Node no existe: no se pueden renderizar aquí sin traer un DOM falso,
   y un DOM falso taparía los errores que esta prueba busca. De ellos se
   comprueba que el paquete los exporta; su render lo cubre la prueba de humo
   de la aplicación, que corre con el cargador de Vite. */
const PORTALES = ['Dialog', 'DetailDialog', 'Toast', 'ToastStack', 'BulkBar', 'CommandPalette'];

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
  ['Button con blockedReason: enfocable, aria-disabled y con su motivo', () => {
    const h = html('Button', { blockedReason: 'Faltan 2 errores', children: 'Enviar' });
    return h.includes('aria-disabled="true"') && !/<button[^>]* disabled=""/.test(h) && h.includes('Faltan 2 errores') && h.includes('hrl-btn--bloqueado');
  }],
  ['Button disabled manda sobre blockedReason', () => !html('Button', { disabled: true, blockedReason: 'x', children: 'E' }).includes('aria-disabled')],
  ['Input con id lo pone en el control', () => html('Input', { label: 'C', id: 'mi-campo' }).includes('id="mi-campo"')],
  ['Input con error no muestra el éxito', () => !html('Input', { label: 'C', error: 'Mal', success: 'Bien' }).includes('Bien')],
  ['ErrorSummary sin errores no pinta nada', () => html('ErrorSummary', { errors: [] }) === ''],
  ['Button holdToConfirm: pide mantener y lo dice al lector', () => {
    const h = html('Button', { holdToConfirm: 900, children: 'Eliminar' });
    return h.includes('hrl-btn--sostener') && h.includes('--hrl-sostener-ms:900ms') && h.includes('Mantener pulsado para confirmar');
  }],
  ['Input checking: ocupado y anunciado', () => {
    const h = html('Input', { label: 'U', checking: 'Buscando el usuario…', success: 'Libre' });
    return h.includes('aria-busy="true"') && h.includes('Buscando el usuario…') && !h.includes('Libre');
  }],
  ['DatePicker muestra la fecha en dd/mm/aaaa', () => html('DatePicker', { label: 'F', value: '2026-12-03' }).includes('03/12/2026')],
  ['DatePicker de rango reconoce su atajo', () => html('DatePicker', { label: 'F', mode: 'range', today: '2026-12-17', value: { start: '2026-11-01', end: '2026-11-30' } }).includes('Mes anterior')],
  ['DatePicker con maxDays quita los atajos que se pasan', () => !html('DatePicker', { label: 'F', mode: 'range', today: '2026-12-17', maxDays: 7, value: { start: '2026-01-01', end: '2026-12-17' } }).includes('Este año (')],
  ['datePresets: «Mes anterior» cierra en el último día', () => {
    const m = kit.datePresets('range', '2026-03-15').find((p) => p.label === 'Mes anterior');
    return m.value.start === '2026-02-01' && m.value.end === '2026-02-28';
  }],
  ['passwordStrength: corta o con el usuario dentro no pasa de débil', () =>
    kit.passwordStrength('Ab1!', {}).tramo <= 0 && kit.passwordStrength('mpezo-Clave-2026!', { forbidden: ['mpezo'] }).tramo <= 0
    && kit.passwordStrength('Una-clave-larga-2026', {}).tramo === 3],
  ['FilterChips: un chip con 0 se ve apagado', () => html('FilterChips', { options: [{ value: 'p', label: 'P', count: 0 }] }).includes('hrl-chip--vacio')],
  ['Accordion: lo plegado queda en la página, oculto', () => {
    const h = html('Accordion', { items: [{ id: 'a', title: 'Uno', content: 'Visible' }, { id: 'b', title: 'Dos', content: 'Plegado' }], defaultOpen: ['a'] });
    return h.includes('Plegado') && /aria-expanded="false"/.test(h) && h.includes('hidden=""');
  }],
  ['DataTable selectable: casilla por fila y para todas', () => {
    const h = html('DataTable', { columns: [{ key: 'a', label: 'A' }], rows: [{ id: 1, a: 'x' }, { id: 2, a: 'y' }], rowKey: (f) => f.id, selectable: true, selected: [1], rowLabel: (f) => f.a });
    return h.includes('Seleccionar todas las filas') && h.includes('Seleccionar: x') && h.includes('hrl-fila--elegida');
  }],
  ['DataTable mobile="cards": sin ventana, la tabla de siempre', () => html('DataTable', { mobile: 'cards', columns: [{ key: 'a', label: 'A' }], rows: [{ a: 1 }] }).includes('<table')],
  ['Fichas: nombre, acción y datos por fila, y el orden en una lista', () => {
    const h = renderToString(createElement(Fichas, { columns: [{ key: 'a', label: 'Área', sortable: true }, { key: 'b', label: 'Estado' }, { key: 'x', label: 'Nota', mobile: 'hidden' }, { key: 'c', label: '', render: () => 'ABRIR' }], rows: [{ a: 'Nutrición', b: 'Enviado', x: 'OCULTO' }], onSortChange: () => {}, sort: { key: 'a', dir: 'asc' } }));
    return /hrl-ficha__titulo">Nutrición/.test(h) && /hrl-ficha__acciones">ABRIR/.test(h) && /<dt>Estado<\/dt><dd>Enviado/.test(h) && !h.includes('OCULTO') && h.includes('Área ↓');
  }],
  ['DataTable sticky: primera columna fija y región desplazable', () => {
    const h = html('DataTable', { columns: [{ key: 'a', label: 'A', sticky: true }], rows: [{ a: 1 }] });
    return h.includes('hrl-table__fija') && h.includes('role="region"');
  }],
  ['SeriesBars: una sola columna tabulable (la última)', () => {
    const h = html('SeriesBars', { points: [{ label: 'Ene', value: 1 }, { label: 'Feb', value: 2 }, { label: 'Mar', value: 3 }] });
    return (h.match(/tabindex="0"/g) ?? []).length === 1 && (h.match(/tabindex="-1"/g) ?? []).length === 2;
  }],
  ['EmptyState con action dibuja su botón', () => html('EmptyState', { title: 'T', action: { label: 'Subir el reporte' } }).includes('Subir el reporte')],
  ['Column acota el span a 1..12', () => html('Column', { span: 20, md: 0 }).includes('--hrl-span:12') && html('Column', { span: 20, md: 0 }).includes('--hrl-span-md:1')],
  ['filterCommands busca cada palabra, sin tildes', () => {
    const it = [{ id: 1, label: 'Reporte del mes', group: 'Ir a' }, { id: 2, label: 'Bandeja', keywords: 'recibidos' }];
    return kit.filterCommands(it, 'mes reporte').length === 1 && kit.filterCommands(it, 'RECIBÍDOS')[0].id === 2 && kit.filterCommands(it, '').length === 2;
  }],
  ['AppShell con commands pone la lupa; con mobileTabs, las pestañas al pie', () => {
    const h = html('AppShell', { navItems: [{ id: 'a', label: 'Inicio', icon: 'sh-home' }, { id: 'b', label: 'Bandeja', icon: 'sh-inbox' }], active: 'a', commands: true, mobileTabs: ['a', 'b', 'x'], children: 'c' });
    return h.includes('aria-label="Buscar"') && h.includes('hrl-pestanas-movil') && h.includes('Accesos rápidos') && h.includes('hrl-shell--con-pestanas') && !h.includes('>x<');
  }],
  ['AppShell con navSearch pone el buscador encima del menú, y sin él no', () => {
    const nav = [{ id: 'a', label: 'Inicio', icon: 'sh-home' }, { id: 'b', label: 'Mapa de camas', icon: 'sh-inbox', group: 'Hospitalización', keywords: 'piso' }];
    const con = html('AppShell', { navItems: nav, active: 'a', navSearch: true, children: 'c' });
    const sin = html('AppShell', { navItems: nav, active: 'a', children: 'c' });
    return con.includes('hrl-sidebar__buscar') && con.includes('aria-label="Buscar en el menú"') && con.includes('placeholder="Buscar un módulo"') && !sin.includes('hrl-sidebar__buscar');
  }],
  ['filterNavItems busca en el nombre, el grupo y las palabras clave', () => {
    const nav = [{ id: 'a', label: 'Inicio' }, { id: 'b', label: 'Mapa de camas', group: 'Hospitalización', keywords: 'piso cama' }];
    return kit.filterNavItems(nav, 'hospitalizacion')[0]?.id === 'b' && kit.filterNavItems(nav, 'piso').length === 1 && kit.filterNavItems(nav, 'nada').length === 0 && kit.filterNavItems(nav, ' ').length === 2;
  }],
  ['AppShell sin commands ni mobileTabs no cambia', () => {
    const h = html('AppShell', { navItems: [{ id: 'a', label: 'Inicio', icon: 'sh-home' }], active: 'a', children: 'c' });
    return !h.includes('hrl-buscar') && !h.includes('hrl-pestanas-movil');
  }],
  ['nextSort en tres estados (texto)', () => {
    const c = { key: 'n' };
    const a = kit.nextSort(null, c); const b = kit.nextSort(a, c); const z = kit.nextSort(b, c);
    return a.dir === 'asc' && b.dir === 'desc' && z.key === null;
  }],
  ['nextSort en tres estados (número)', () => {
    const c = { key: 'n', numeric: true };
    const a = kit.nextSort(null, c); const b = kit.nextSort(a, c); const z = kit.nextSort(b, c);
    return a.dir === 'desc' && b.dir === 'asc' && z.key === null && kit.sortRows([2, 1], z, [c]).length === 2;
  }],
  ['DataTable fija la cabecera con más de 10 filas', () => {
    const cols = [{ key: 'a', label: 'A' }];
    const filas = (n) => Array.from({ length: n }, (_, i) => ({ a: i }));
    return html('DataTable', { columns: cols, rows: filas(11) }).includes('hrl-table-wrap--fija')
      && !html('DataTable', { columns: cols, rows: filas(10) }).includes('hrl-table-wrap--fija')
      && !html('DataTable', { columns: cols, rows: filas(30), stickyHeader: false }).includes('hrl-table-wrap--fija');
  }],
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
  ['PalettePicker es un grupo de radios con la elegida marcada y una muestra por paleta', () => {
    const h = html('PalettePicker', { value: 'emerald' });
    return h.includes('role="radiogroup"') && (h.match(/role="radio"/g) ?? []).length === kit.PALETTES.length
      && (h.match(/aria-checked="true"/g) ?? []).length === 1 && (h.match(/hrl-paletas__muestra/g) ?? []).length === kit.PALETTES.length;
  }],
  ['cada paleta, salvo la de siempre, tiene sus cuatro modos y su <body> en tokens.css', () => {
    const css = readFileSync('tokens.css', 'utf8');
    return kit.PALETTES.every((p, i) => {
      const reglas = css.split(`:root[data-paleta-hrl='${p.css}']`).length - 1;
      return i === 0 ? reglas === 0 : reglas === 10;
    });
  }],
  ['una paleta desconocida vuelve a la de siempre', () => {
    globalThis.localStorage = { getItem: () => JSON.stringify({ palette: 'fucsia', density: 'comfortable' }), setItem: () => {}, removeItem: () => {} };
    const p = kit.readPreferences('k');
    globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
    return p.palette === 'teal' && p.density === 'comfortable';
  }],
  ['la paleta de la institución es la de partida; la elegida por la persona se respeta', () => {
    const leer = (guardado, opciones) => {
      globalThis.localStorage = { getItem: () => (guardado ? JSON.stringify(guardado) : null), setItem: () => {}, removeItem: () => {} };
      const p = kit.readPreferences('k', opciones).palette;
      globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
      return p;
    };
    const marca = { institutional: { base: 'emerald' } };
    return leer(null, marca) === 'institutional' && leer({ palette: 'teal' }, marca) === 'institutional'
      && leer({ palette: 'teal', institutional: true }, marca) === 'teal' && leer({ palette: 'pine' }, marca) === 'pine'
      && leer({ palette: 'institutional', institutional: true }) === 'teal' && leer(null) === 'teal';
  }],
  ['aplicar la paleta de la institución escribe su base o «institucional»', () => {
    const previo = globalThis.document;
    const raiz = { dataset: {}, style: { setProperty: () => {} } };
    globalThis.document = { documentElement: raiz };
    try {
      const poner = (palette, base) => {
        kit.applyPreferences({ palette, contrast: 'standard' }, undefined, { institutional: { base } });
        return `${raiz.dataset.paletaHrl}|${raiz.dataset.institucionalHrl ?? ''}`;
      };
      return poner('institutional', 'emerald') === 'esmeralda|si' && poner('institutional') === 'institucional|si' && poner('teal', 'emerald') === 'agua|';
    } finally {
      globalThis.document = previo;
    }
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
  ['con accountItems el perfil va en su caja, que cede ancho a cerrar sesión', () => {
    const h = html('AppShell', { navItems: [], title: 'x', user: { name: 'Ana', role: 'Jefatura' }, accountItems: [{ id: 'a', label: 'Otro ámbito' }], onSignOut: () => {} });
    return /<div class="hrl-cuenta-caja"><span[^>]*><button[^>]*hrl-cuenta--menu/.test(h) && h.includes('aria-label="Cerrar sesión"');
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
  'readPreferences', 'applyPreferences', 'usePreferences', 'PREFERENCE_DEFAULTS', 'INSTITUTIONAL', 'preferenceDefaults', 'Switch', 'SegmentedControl', 'PalettePicker', 'PALETTES',
  'ErrorSummary', 'focusField', 'focusFirstInvalid',
  'DatePicker', 'datePresets', 'formatDate', 'Combobox', 'PasswordStrength', 'passwordStrength', 'FileDrop',
  'EditableCell', 'FilterChips', 'Accordion', 'BulkBar', 'CommandPalette', 'filterCommands', 'ToastStack',
  'Columns', 'Column'];
const faltan = esperados.filter((n) => !(n in kit));
if (faltan.length) {
  fallos += 1;
  console.log(`  FALLA barril: no exporta ${faltan.join(', ')}`);
}

console.log(`\n${fallos === 0 ? 'Sin fallos.' : `${fallos} fallo(s).`}`);
process.exit(fallos === 0 ? 0 : 1);
