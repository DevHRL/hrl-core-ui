import { useState } from 'react';
import { AppShell, Button, Card, PALETTES, Tooltip } from '../src/index.js';

export default { title: 'Layout / AppShell', meta: { fullscreen: true } };

const NAV = [
  { id: 'resumen', label: 'Resumen', icon: 'sh-pie' },
  { id: 'indicadores', label: 'Indicadores', icon: 'sh-lines', group: 'Análisis' },
  { id: 'calidad', label: 'Calidad de datos', icon: 'sh-check', group: 'Análisis', badge: 3 },
  { id: 'config', label: 'Configuración', icon: 'sh-gear', group: 'Sistema' },
];

const NOTIFICACIONES = [
  { id: '1', title: 'Nuevo aviso', body: 'Se encontraron 3 registros por revisar.', unread: true },
  { id: '2', title: 'Reporte generado', body: 'El reporte mensual ya está disponible.', unread: false },
];

/* Ejemplo mínimo, no una réplica de ningún sistema real: el shell no sabe de
   ningún dominio concreto, así que esta demo tampoco debería fingir que sí. */
export const Basico = () => {
  const [activo, setActivo] = useState('resumen');
  return (
    <div style={{ height: '100vh' }}>
      <AppShell
        navItems={NAV}
        active={activo}
        onSelect={setActivo}
        title="Resumen"
        breadcrumbs={[{ label: 'Inicio' }, { label: 'Resumen' }]}
        brand="Sistema de ejemplo"
        themeKey="hrl_catalogo_theme"
        preferencesKey="hrl_catalogo_prefs"
        banner={{ status: { icon: 'sh-ok', label: 'Todo al día', detail: 'Septiembre de 2026 · sin pendientes' } }}
        user={{ name: 'Persona de prueba', role: 'Administración' }}
        notifications={NOTIFICACIONES}
        onSignOut={() => {}}
      >
        <Card title="Contenido de la vista">Aquí va el panel que corresponda a cada módulo.</Card>
      </AppShell>
    </div>
  );
};

/* El menú recuerda si estaba plegado (localStorage `hrl_menu`), así que la demo
   lo deja plegado antes de montar el shell. Al plegar, el logo pasa a ser solo
   el escudo y cada módulo queda a la misma altura que con el menú abierto:
   los rótulos de grupo se vuelven una línea del mismo alto. */
export const MenuPlegado = () => {
  const [listo] = useState(() => {
    try {
      localStorage.setItem('hrl_menu', 'plegado');
    } catch {
      /* Sin almacenamiento, el shell arranca abierto: se pliega con su botón. */
    }
    return true;
  });
  const [activo, setActivo] = useState('indicadores');
  return (
    listo && (
      <div style={{ height: '100vh' }}>
        <AppShell
          navItems={NAV}
          active={activo}
          onSelect={setActivo}
          title="Indicadores"
          breadcrumbs={[{ label: 'Análisis' }, { label: 'Indicadores' }]}
          brand="Sistema de ejemplo"
          themeKey="hrl_catalogo_theme"
          preferencesKey="hrl_catalogo_prefs"
          banner={{ status: { icon: 'sh-ok', label: 'Menú plegado', detail: 'Cada módulo conserva su altura' } }}
          user={{ name: 'Persona de prueba', role: 'Administración' }}
          notifications={NOTIFICACIONES}
          onSignOut={() => {}}
        >
          <Card title="Menú plegado">Use el botón de la barra superior para abrirlo y comparar las alturas.</Card>
        </AppShell>
      </div>
    )
  );
};

/* La cabecera en banda (`banner`): la vista se presenta con `PageBanner` al
   principio del contenido, en vez de `PageHeader` en la barra fija. En la
   portada lleva la mascota y la hora; el estado se dice una vez, con sus
   acciones. El avatar abre el cajón del perfil, donde están el modo oscuro y
   las preferencias de lectura (contraste, tamaño del texto, subrayar enlaces).
   Claves propias de la demo: lo que se elija aquí no se lleva a las demás
   historias. */
export const ConBanda = () => {
  const [activo, setActivo] = useState('resumen');
  return (
    <div style={{ height: '100vh' }}>
      <AppShell
        navItems={NAV}
        active={activo}
        onSelect={setActivo}
        title="Departamento de ejemplo"
        subtitle="Sábado, 3 de octubre de 2026"
        breadcrumbs={[{ label: 'Área' }, { label: 'Inicio' }]}
        brand="Sistema de ejemplo"
        themeKey="hrl_catalogo_theme"
        preferencesKey="hrl_catalogo_prefs"
        banner={{
          clock: true,
          mascot: 'idle',
          status: { icon: 'sh-clock', label: 'Pendiente de envío', detail: 'Reporte de septiembre · hasta el lunes 5 de octubre (quedan 2 días)' },
          actions: (
            <>
              <Tooltip title="Subir el archivo" body="Suba la plantilla del mes, llena, para que se revise.">
                <Button tone="cta" icon="sh-upload">Subir el archivo</Button>
              </Tooltip>
              <Tooltip title="Llenar a mano" body="Digite las cifras en los cuadros, sin archivo.">
                <Button tone="ghost" icon="sh-pencil">Llenar a mano</Button>
              </Tooltip>
            </>
          ),
        }}
        user={{ name: 'Persona de prueba', email: 'persona@ejemplo.pe', role: 'Jefatura de área' }}
        notifications={NOTIFICACIONES}
        onSignOut={() => {}}
      >
        <Card icon="sh-gear" accent="var(--primary)" title="Apariencia y accesibilidad">
          Abra el perfil (el avatar, arriba a la derecha) para cambiar el modo oscuro, el contraste, el tamaño del texto y
          el subrayado de los enlaces: la banda y el contenido cambian al instante.
        </Card>
      </AppShell>
    </div>
  );
};

/* Fuera de la portada, la banda dice solo el estado del módulo: sin mascota
   ni hora, y con una advertencia la etiqueta va sobre amarillo. */
export const ConBandaAviso = () => {
  const [activo, setActivo] = useState('indicadores');
  return (
    <div style={{ height: '100vh' }}>
      <AppShell
        navItems={NAV}
        active={activo}
        onSelect={setActivo}
        title="Cumplimiento del mes"
        subtitle="Qué áreas entregaron su reporte y cuáles faltan"
        breadcrumbs={[{ label: 'Análisis' }, { label: 'Indicadores' }]}
        brand="Sistema de ejemplo"
        themeKey="hrl_catalogo_theme"
        preferencesKey="hrl_catalogo_prefs"
        banner={{
          status: { icon: 'sh-warn', tone: 'warning', label: '7 de 10 áreas entregaron', detail: 'Septiembre de 2026 · 2 áreas tienen el plazo vencido' },
        }}
        user={{ name: 'Persona de prueba', role: 'Administración' }}
        notifications={NOTIFICACIONES}
        onSignOut={() => {}}
      >
        <Card title="Contenido de la vista">Aquí va el panel que corresponda a cada módulo.</Card>
      </AppShell>
    </div>
  );
};

/* Banco de pruebas de la banda: desde los controles de la barra lateral se
   cambia el estado de la mascota, el tono del estado y la hora. Con el avatar
   se prueban, además, el modo oscuro, el contraste, el tamaño del texto y el
   subrayado de los enlaces sobre la misma pantalla. */
export const BancoDeLaBanda = ({ mascota, aviso, reloj, acciones }) => {
  const [activo, setActivo] = useState('resumen');
  return (
    <div style={{ height: '100vh' }}>
      <AppShell
        navItems={NAV}
        active={activo}
        onSelect={setActivo}
        title="Departamento de ejemplo"
        subtitle="Sábado, 3 de octubre de 2026"
        breadcrumbs={[{ label: 'Área' }, { label: 'Inicio' }]}
        brand="Sistema de ejemplo"
        themeKey="hrl_catalogo_theme"
        preferencesKey="hrl_catalogo_prefs"
        banner={{
          clock: reloj,
          mascot: mascota === 'ninguna' ? undefined : mascota,
          status: aviso
            ? { icon: 'sh-warn', tone: 'warning', label: 'Vence hoy', detail: 'Reporte de septiembre · último día del plazo' }
            : { icon: 'sh-clock', label: 'Pendiente de envío', detail: 'Reporte de septiembre · quedan 2 días' },
          actions: acciones && (
            <>
              <Button tone="cta" icon="sh-upload">Subir el archivo</Button>
              <Button tone="ghost" icon="sh-pencil">Llenar a mano</Button>
            </>
          ),
        }}
        user={{ name: 'Persona de prueba', email: 'persona@ejemplo.pe', role: 'Jefatura de área' }}
        notifications={NOTIFICACIONES}
        onSignOut={() => {}}
      >
        <Card icon="sh-gear" accent="var(--primary)" title="Apariencia y accesibilidad">
          Abra el perfil (el avatar) para cambiar el modo oscuro, el contraste, el tamaño del texto y el subrayado de enlaces.
        </Card>
      </AppShell>
    </div>
  );
};

BancoDeLaBanda.args = { mascota: 'idle', aviso: false, reloj: true, acciones: true };
BancoDeLaBanda.argTypes = {
  mascota: { control: { type: 'select' }, options: ['ninguna', 'idle', 'thinking', 'done', 'problem', 'sleeping'] },
};

/* Buscador del menú (2.7.0): con muchos módulos en grupos plegados, escribir
   una parte del nombre es más corto que recordar en qué grupo está. Intro abre
   el primero, las flechas recorren los que quedan y Esc borra. */
const NAV_LARGO = [
  { id: 'inicio', label: 'Inicio', icon: 'sh-home' },
  { id: 'bandeja', label: 'Bandeja de entrada', icon: 'sh-inbox', group: 'Trabajo diario', badge: 4 },
  { id: 'agenda', label: 'Agenda', icon: 'sh-calendar', group: 'Trabajo diario' },
  { id: 'tareas', label: 'Tareas pendientes', icon: 'sh-check', group: 'Trabajo diario' },
  { id: 'indicadores', label: 'Indicadores', icon: 'sh-lines', group: 'Análisis', keywords: 'metas tablero' },
  { id: 'consolidado', label: 'Consolidado mensual', icon: 'sh-pie', group: 'Análisis' },
  { id: 'historial', label: 'Historial', icon: 'sh-clock', group: 'Análisis' },
  { id: 'cuentas', label: 'Cuentas y roles', icon: 'sh-people', group: 'Administración', keywords: 'usuarios permisos' },
  { id: 'plazos', label: 'Plazos', icon: 'sh-calendar', group: 'Administración' },
  { id: 'config', label: 'Configuración', icon: 'sh-gear', group: 'Administración' },
];

export const ConBuscadorDelMenu = () => {
  const [activo, setActivo] = useState('inicio');
  return (
    <div style={{ height: '100vh' }}>
      <AppShell
        navItems={NAV_LARGO}
        collapsibleGroups={['Trabajo diario', 'Análisis', 'Administración']}
        active={activo}
        onSelect={setActivo}
        navSearch
        commands
        title={NAV_LARGO.find((n) => n.id === activo)?.label}
        brand="Sistema de ejemplo"
        themeKey="hrl_catalogo_theme"
        preferencesKey="hrl_catalogo_prefs"
        user={{ name: 'Persona de prueba', role: 'Administración' }}
        onSignOut={() => {}}
      >
        <Card title="Pruebe a escribir «usuarios» o «consol» en el buscador del menú">
          Los grupos se abren solos mientras se busca y se vuelven a cerrar al borrar.
        </Card>
      </AppShell>
    </div>
  );
};

/* Un sistema con marca propia: «Institucional» es la primera paleta de la
   personalización y la que ve quien no eligió otra. */
export const ConPaletaDeLaInstitucion = () => {
  const [activo, setActivo] = useState(NAV_LARGO[0].id);
  return (
    <div style={{ margin: 'calc(var(--space-6) * -1)' }}>
      <AppShell
        navItems={NAV_LARGO}
        active={activo}
        onSelect={setActivo}
        title="Paleta de la institución"
        brand="Sistema de ejemplo"
        themeKey="hrl_catalogo_theme"
        preferencesKey="hrl_catalogo_marca_prefs"
        institutionalPalette={{ ...PALETTES.find((p) => p.value === 'pine'), label: 'Institucional', description: 'La de la institución', base: 'pine' }}
        user={{ name: 'Persona de prueba', role: 'Administración' }}
        onSignOut={() => {}}
      >
        <Card title="Abra la personalización (el engranaje)">La institución usa «Pino»; cada persona puede elegir otra y «Restablecer» vuelve a esta.</Card>
      </AppShell>
    </div>
  );
};
