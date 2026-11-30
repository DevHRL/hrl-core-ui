import { useLayoutEffect, useRef, useState } from 'react';
import {
  AppShell,
  Badge,
  Button,
  CapacityMeter,
  Card,
  DayTimeline,
  Grid,
  IconButton,
  PaginatedTable,
  Ranking,
  SeriesBars,
  Stack,
  StatCard,
} from '../../src/index.js';

export default { title: 'Fundamentos / Densidad' };

/* Densidad: compacta (la de siempre desde 2.1.0) y cómoda (el aspecto de
   2.0.0). La compacta queda a medio camino entre 2.0.0 y una muy apretada: rellenos, separaciones, el alto de los controles con ratón y el de
   las filas bajan medio escalón, los radios y las cifras grandes se acortan, y
   acomoda lado a lado lo que cabe: la cifra de un indicador junto a su
   etiqueta, la descripción de una tarjeta junto a su título, y más secciones
   por fila en Mosaic. El saludo de la cabecera conserva su fila y su tamaño, y
   el texto de lectura no cambia.

   Rige sin hacer nada. La preferencia `density` (usePreferences, o «Densidad»
   en la personalización de AppShell) vuelve a la cómoda escribiendo
   data-densidad-hrl="normal" en <html>. En el
   catálogo, el interruptor de abajo a la derecha (Shift+D) cambia todas las
   historias entre «Antes» y «Después». */

const NAV = [
  { id: 'hoy', label: 'Hoy', icon: 'sh-home' },
  { id: 'agenda', label: 'Agenda', icon: 'sh-calendar', group: 'Atención' },
  { id: 'pacientes', label: 'Pacientes', icon: 'sh-people', group: 'Atención' },
  { id: 'aprobaciones', label: 'Aprobaciones', icon: 'sh-check', group: 'Atención', badge: 7 },
  { id: 'indicadores', label: 'Indicadores', icon: 'sh-chart', group: 'Análisis' },
  { id: 'config', label: 'Configuración', icon: 'sh-gear', group: 'Sistema' },
];

const VISTAS = [
  { id: 'hoy', label: 'Hoy' },
  { id: 'manana', label: 'Mañana' },
  { id: 'semana', label: 'Esta semana' },
];

/* Datos de ejemplo y genéricos: el catálogo enseña el sistema de diseño, no
   ningún sistema concreto. */
const ESTADOS = ['ok', 'ok', 'warn', 'ok', 'crit', 'ok', 'none', 'ok', 'warn', 'ok'];
const ROTULO = { ok: 'Lista', warn: 'Por revisar', crit: 'En riesgo', none: 'Sin dato' };
const SERVICIOS = ['Consulta externa', 'Laboratorio', 'Imagenología', 'Emergencia', 'Pediatría'];

const CITAS = ESTADOS.map((estado, i) => ({
  id: `C-${2101 + i}`,
  servicio: SERVICIOS[i % SERVICIOS.length],
  hora: `${String(8 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`,
  estado,
}));

const COLUMNAS = [
  { key: 'id', label: 'Cita', render: (f) => <a href={`#${f.id}`}>{f.id}</a> },
  { key: 'servicio', label: 'Servicio' },
  { key: 'hora', label: 'Hora', render: (f) => <span className="hrl-mono">{f.hora}</span> },
  { key: 'estado', label: 'Estado', render: (f) => <Badge label={ROTULO[f.estado]} tone={f.estado} /> },
  {
    key: 'acciones',
    label: '',
    align: 'right',
    render: (f) => <IconButton icon="sh-eye" aria-label={`Ver la cita ${f.id}`} />,
  },
];

const PENDIENTES = CITAS.filter((c) => c.estado !== 'ok');

const POR_SERVICIO = [
  { name: 'Consulta externa', value: 42, color: 'var(--primary)' },
  { name: 'Laboratorio', value: 31, color: 'var(--info)' },
  { name: 'Imagenología', value: 18, color: 'var(--warning)' },
  { name: 'Emergencia', value: 9, color: 'var(--destructive)' },
];

const MESES = [
  { label: 'jun', value: 96 },
  { label: 'jul', value: 104 },
  { label: 'ago', value: 99 },
  { label: 'sep', value: 118 },
  { label: 'oct', value: 121 },
  { label: 'nov', value: null },
];

const SALAS = [
  {
    key: 'a',
    title: 'Sala 101',
    subtitle: 'Piso 1',
    blocks: [
      { key: '1', start: '08:00', end: '12:00', label: 'Persona Uno', detail: '12 de 16 ocupados', tone: 'ok' },
      { key: '2', start: '14:00', end: '17:00', label: 'Persona Tres', tone: 'violet' },
    ],
  },
  { key: 'b', title: 'Sala 102', subtitle: 'Piso 1', blocks: [{ key: '3', start: '07:00', end: '13:00', label: 'Persona Dos', tone: 'info' }] },
  { key: 'c', title: 'Sala 201', subtitle: 'Piso 2', blocks: [{ key: '4', start: '09:00', end: '11:00', label: 'Persona Cuatro', tone: 'none', outline: true }] },
];

/* Con ?densidad=normal|compacta en la URL (la comparación lado a lado), cada
   marco recuerda sus preferencias aparte, ya con su densidad, para que la
   personalización de AppShell no la pise al montarse. */
function clavePreferencias() {
  const fija = new URLSearchParams(window.location.search).get('densidad');
  if (fija !== 'normal' && fija !== 'compacta') return 'hrl_catalogo_prefs';
  const clave = `hrl_catalogo_prefs_${fija}`;
  try {
    const previas = JSON.parse(localStorage.getItem(clave) ?? '{}') ?? {};
    localStorage.setItem(clave, JSON.stringify({ ...previas, density: fija === 'compacta' ? 'compact' : 'comfortable' }));
  } catch {
    /* Sin almacenamiento, la densidad la fija igual el catálogo. */
  }
  return clave;
}

/* Una aplicación entera: menú, barra con vistas, cabecera con estado y
   acciones, cifras y un tablero de dos columnas. Es la pantalla donde más se nota
   la densidad. */
export const AplicacionCompleta = () => {
  const [activo, setActivo] = useState('hoy');
  const [vista, setVista] = useState('hoy');
  const [clave] = useState(clavePreferencias);
  return (
    <div style={{ height: '100vh' }}>
      <AppShell
        navItems={NAV}
        active={activo}
        onSelect={setActivo}
        tabs={{ items: VISTAS, active: vista, onSelect: setVista, label: 'Periodo' }}
        title="Buenos días"
        subtitle="96 de 128 citas están listas; 7 esperan una revisión."
        breadcrumbs={[{ label: 'Atención' }, { label: 'Hoy' }]}
        date="Lunes, 30 de noviembre de 2026"
        banner={{
          clock: true,
          status: { icon: 'sh-clock', tone: 'warning', label: '7 por revisar', detail: 'La próxima vence a las 8:45' },
          actions: (
            <>
              <Button tone="cta" icon="sh-check">Revisar ahora</Button>
              <Button tone="ghost" icon="sh-export">Exportar</Button>
            </>
          ),
        }}
        brand="Sistema de ejemplo"
        themeKey="hrl_catalogo_theme"
        preferencesKey={clave}
        user={{ name: 'Persona de prueba', email: 'persona@ejemplo.pe', role: 'Jefatura de área' }}
        notifications={[{ id: '1', title: 'Nuevo aviso', body: 'Hay 3 citas por revisar.', unread: true }]}
        onSignOut={() => {}}
      >
        {/* El borde de la página lo pone cada aplicación; aquí sigue la escala,
            que la densidad compacta también aprieta. */}
        <div style={{ display: 'grid', gap: 'var(--space-4)', padding: '0 var(--space-5)' }}>
          <Grid columns={4}>
            <StatCard label="Listas" value="96" percent={75} severity="normal" note="Admisión, cobertura y autorización" />
            <StatCard label="En trámite" value="14" percent={11} severity="neutral" note="Se resuelven sin intervención" />
            <StatCard label="Por revisar" value="7" percent={5} severity="suspect" note="La próxima vence a las 8:45" />
            <StatCard label="En riesgo" value="11" percent={9} severity="abnormal" note="4 cobertura · 4 admisión · 3 autorización" />
          </Grid>

          {/* Dos columnas que crecen cada una por su cuenta, como un tablero: lo
              ancho (agenda y tabla) a la izquierda, lo corto apilado a la
              derecha. Ninguna fila espera a la de al lado, así que no quedan
              huecos bajo las tarjetas cortas. */}
          <div className="showroom-tablero">
            <Stack gap={4}>
              <Card title="Salas del día" subtitle="Quién atiende en cada sala y hasta qué hora">
                <DayTimeline label="Salas del día" now="10:30" rows={SALAS} />
              </Card>
              <Card title="Citas de la mañana" total={String(CITAS.length)} subtitle="Ordenadas por hora">
                <PaginatedTable columns={COLUMNAS} rows={CITAS} perPage={10} legend="Datos de ejemplo" />
              </Card>
            </Stack>
            <Stack gap={4}>
              <Card title="Citas por mes" subtitle="Noviembre aún no cierra">
                <SeriesBars points={MESES} unit="citas" emptyTail="Sin cierre" label="Citas por mes" height={180} />
              </Card>
              <Card title="Pendientes" total={String(PENDIENTES.length)} subtitle="Por vencimiento">
                <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
                  {PENDIENTES.map((c) => (
                    <div key={c.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-2)' }}>
                      <span style={{ fontSize: 'var(--text-base)' }}>
                        <strong>{c.id}</strong> · {c.servicio}
                      </span>
                      <Badge label={ROTULO[c.estado]} tone={c.estado} />
                    </div>
                  ))}
                </div>
              </Card>
              <Card title="Por servicio" subtitle="Hoy, hasta las 12:00">
                <Ranking rows={POR_SERVICIO} />
              </Card>
              <Card title="Cupos del turno" subtitle="Mañana">
                <CapacityMeter
                  label="Cupos del turno"
                  unit="cupos"
                  total={20}
                  segments={[
                    { key: 'a', label: 'Ocupados aquí', value: 9 },
                    { key: 'b', label: 'Ocupados en otro sistema', value: 5, tone: 'violet' },
                  ]}
                />
              </Card>
            </Stack>
          </div>
        </div>
      </AppShell>
    </div>
  );
};
AplicacionCompleta.meta = { fullscreen: true };

/* Las dos densidades a la vez, cada una en su propio marco: es la misma
   historia de arriba, con la densidad fijada en la URL. Cada marco dibuja la
   pantalla a 1440 px de ancho, como un monitor de escritorio, y se reduce para
   caber en su mitad. El interruptor no las toca. */
const ANCHO_PANTALLA = 1440;

function Marco({ titulo, densidad }) {
  const ref = useRef(null);
  const [escala, setEscala] = useState(0.5);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const medir = () => setEscala(el.clientWidth / ANCHO_PANTALLA);
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const src = `${window.location.pathname}?story=fundamentos--densidad--aplicacion-completa&mode=preview&densidad=${densidad}`;
  return (
    <figure>
      <figcaption>{titulo}</figcaption>
      <div className="showroom-comparar__ventana" ref={ref}>
        <iframe
          title={titulo}
          src={src}
          style={{ width: ANCHO_PANTALLA, height: `calc(100% / ${escala})`, transform: `scale(${escala})` }}
        />
      </div>
    </figure>
  );
}

export const LadoALado = () => (
  <div className="showroom-comparar">
    <Marco titulo="Antes · v2.0.0" densidad="normal" />
    <Marco titulo="Después · compacta" densidad="compacta" />
  </div>
);
LadoALado.meta = { fullscreen: true };
