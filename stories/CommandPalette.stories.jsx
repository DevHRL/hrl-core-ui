import { useCallback, useState } from 'react';
import { Button, CommandPalette, COMMAND_SHORTCUT, useCommandShortcut } from '../src/index.js';

export default { title: 'Capas flotantes / CommandPalette' };

const PROTOCOLOS = [
  { id: 'p14', expediente: 'PI-2026-014', titulo: 'Prevalencia de anemia en gestantes' },
  { id: 'p09', expediente: 'PI-2026-009', titulo: 'Dengue en menores de cinco años' },
  { id: 'p03', expediente: 'PI-2025-103', titulo: 'Adherencia al tratamiento antituberculoso' },
];

/* Se monta con createPortal en document.body: solo se ve sirviendo la
   historia en el navegador (`ladle serve`). Ctrl K / ⌘ K también la abre. */
export const Sistema = () => {
  const [abierta, setAbierta] = useState(false);
  const [elegido, setElegido] = useState(null);
  const abrir = useCallback(() => setAbierta(true), []);
  useCommandShortcut(abrir);

  const ir = (destino) => () => setElegido(destino);
  const items = [
    { id: 'nuevo', group: 'Acciones', label: 'Registrar nuevo protocolo', icon: 'sh-plus', onSelect: ir('/protocolos/nuevo') },
    ...PROTOCOLOS.map((p) => ({ id: p.id, group: 'Protocolos', label: p.expediente, hint: p.titulo, icon: 'sh-doc', mono: true, onSelect: ir(`/protocolos/${p.id}`) })),
    { id: 'inicio', group: 'Secciones', label: 'Inicio', icon: 'sh-home', keywords: ['portada', 'resumen'], onSelect: ir('/') },
    { id: 'instituciones', group: 'Secciones', label: 'Instituciones', hint: 'Catálogos', icon: 'sh-table', onSelect: ir('/instituciones') },
    { id: 'convenios', group: 'Secciones', label: 'Convenios', hint: 'Catálogos', icon: 'sh-folder', onSelect: ir('/convenios') },
    { id: 'usuarios', group: 'Secciones', label: 'Usuarios', hint: 'Administración', icon: 'sh-people', keywords: ['cuentas', 'roles'], onSelect: ir('/usuarios') },
  ];

  return (
    <>
      <Button tone="ghost" icon="sh-search" onClick={abrir}>
        Buscar <kbd style={{ marginLeft: 8, fontSize: 'var(--text-xs)', opacity: 0.7 }}>{COMMAND_SHORTCUT}</kbd>
      </Button>
      {elegido && <p>Ir a: <code>{elegido}</code></p>}
      <CommandPalette
        open={abierta}
        onClose={() => setAbierta(false)}
        items={items}
        maxPerGroup={5}
        placeholder="Expediente, título o sección"
        emptyText={(t) => `Sin resultados para «${t}». Prueba con el número de expediente o parte del nombre.`}
      />
    </>
  );
};
