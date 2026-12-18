import { useState } from 'react';
import { Accordion, AppShell, Button, Card, Column, Columns, CommandPalette, DropdownMenu, EmptyState, ToastStack } from '../src/index.js';

export default { title: 'Composición / Novedades' };

export const MantenerPulsado = () => {
  const [hecho, setHecho] = useState(0);
  return (
    <div style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
      <Button tone="danger" icon="sh-trash" holdToConfirm onClick={() => setHecho((n) => n + 1)}>Eliminar el reporte</Button>
      <Button tone="cta" holdToConfirm={2000} onClick={() => setHecho((n) => n + 1)}>Remitir a DIRESA (2 s)</Button>
      <p>Confirmado {hecho} {hecho === 1 ? 'vez' : 'veces'}. Con el teclado: mantener Espacio o Intro.</p>
    </div>
  );
};

export const Acordeon = () => (
  <div style={{ maxWidth: 560 }}>
    <Accordion
      defaultOpen={['que']}
      items={[
        { id: 'que', title: '¿Qué mide la ficha 18?', content: 'Los egresos hospitalarios del mes por cama disponible.' },
        { id: 'quien', title: '¿Quién la registra?', meta: 'Estadística', content: 'Se calcula con los reportes que envían las áreas.' },
        { id: 'cuando', title: '¿Cuándo se actualiza?', content: 'Al cerrar cada mes. Pruebe Ctrl+F con «cerrar»: abre la sección.' },
      ]}
    />
  </div>
);

export const DoceColumnas = () => (
  <Columns>
    <Column span={12} md={8}><Card title="Ocho de doce">Ancha desde 600 px de contenedor.</Card></Column>
    <Column span={12} md={4}><Card title="Cuatro">Al lado.</Card></Column>
    <Column span={6} lg={3}><Card title="A">Mitad en el teléfono.</Card></Column>
    <Column span={6} lg={3}><Card title="B">…</Card></Column>
    <Column span={6} lg={3}><Card title="C">…</Card></Column>
    <Column span={6} lg={3}><Card title="D">…</Card></Column>
  </Columns>
);

export const AvisosApilados = () => {
  const [avisos, setAvisos] = useState([]);
  const n = avisos.length;
  return (
    <>
      <Button onClick={() => setAvisos((a) => [...a, { id: Date.now(), message: `Enviado a la oficina ${n + 1}`, action: n % 2 ? { label: 'Deshacer', onClick: () => {} } : undefined }])}>Agregar un aviso</Button>
      <ToastStack toasts={avisos} onDismiss={(id) => setAvisos((a) => a.filter((x) => x.id !== id))} />
    </>
  );
};

export const VacioConAccion = () => (
  <EmptyState icon="sh-inbox" title="Aún no hay reportes este mes" body="El reporte de diciembre se abre el día 1." action={{ label: 'Subir el reporte', icon: 'sh-upload', onClick: () => {} }} />
);

export const MenuConGrupos = () => (
  <DropdownMenu
    trigger={<Button icon="sh-more">Acciones</Button>}
    items={[
      { heading: 'Exportar' },
      { id: 'xlsx', label: 'Excel', icon: 'sh-table' },
      { id: 'pdf', label: 'PDF', icon: 'sh-doc' },
      { separator: true },
      { heading: 'Reporte' },
      { id: 'reabrir', label: 'Reabrir', icon: 'sh-refresh' },
      { id: 'remitir', label: 'Remitir', icon: 'sh-send' },
      { id: 'borrar', label: 'Eliminar', icon: 'sh-trash', tone: 'danger' },
    ]}
  />
);

const NAV = [
  { id: 'inicio', label: 'Inicio', icon: 'sh-home' },
  { id: 'reporte', label: 'Reporte del mes', icon: 'sh-doc' },
  { id: 'bandeja', label: 'Bandeja', icon: 'sh-inbox', badge: 2 },
  { id: 'indicadores', label: 'Indicadores', icon: 'sh-chart', group: 'Análisis' },
  { id: 'cumplimiento', label: 'Cumplimiento', icon: 'sh-check', group: 'Análisis' },
];

export const BusquedaGlobal = () => {
  const [abierta, setAbierta] = useState(true);
  return (
    <>
      <Button icon="sh-search" onClick={() => setAbierta(true)}>Abrir la búsqueda</Button>
      <CommandPalette
        open={abierta}
        onClose={() => setAbierta(false)}
        recentKey="ladle_recientes"
        items={[
          ...NAV.map((n) => ({ id: n.id, label: n.label, icon: n.icon, group: 'Ir a' })),
          { id: 'exportar', label: 'Exportar el mes a Excel', icon: 'sh-export', group: 'Acciones', keywords: 'descargar xlsx' },
        ]}
      />
    </>
  );
};

/* En una ventana de menos de 900 px: pestañas al pie y la lupa en la barra
   (Ctrl+K también la abre). */
export const ShellEnTelefono = () => {
  const [activo, setActivo] = useState('inicio');
  return (
    <AppShell
      navItems={NAV}
      active={activo}
      onSelect={setActivo}
      brand="Sistema de prueba"
      title={NAV.find((n) => n.id === activo)?.label}
      user={{ name: 'Persona de prueba', role: 'Estadística' }}
      commands={[{ id: 'exportar', label: 'Exportar el mes a Excel', icon: 'sh-export', group: 'Acciones' }]}
      commandsKey="ladle_shell_recientes"
      mobileTabs={['inicio', 'reporte', 'bandeja']}
    >
      <Card title="Contenido">Reduzca la ventana para ver las pestañas al pie.</Card>
    </AppShell>
  );
};
ShellEnTelefono.meta = { fullscreen: true };
