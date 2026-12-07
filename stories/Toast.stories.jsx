import { useState } from 'react';
import { Button, Toast, ToastHost, toast } from '../src/index.js';

export default { title: 'Capas flotantes / Toast' };

export const Basico = () => {
  const [mensaje, setMensaje] = useState(null);
  return (
    <>
      <Button onClick={() => setMensaje('Cambios guardados')}>Guardar</Button>
      <Toast message={mensaje} onClose={() => setMensaje(null)} />
    </>
  );
};

/* Cola de avisos (2.2.0): `toast.*` desde cualquier manejador; <ToastHost />
   una sola vez en la aplicación. */
export const Cola = () => (
  <>
    <ToastHost />
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <Button onClick={() => toast.success('Protocolo registrado', { description: 'Expediente PI-2026-014' })}>Éxito</Button>
      <Button tone="ghost" onClick={() => toast.info('Hay una nueva versión del reglamento')}>Información</Button>
      <Button tone="ghost" onClick={() => toast.warning('El plazo vence mañana')}>Advertencia</Button>
      <Button tone="danger" onClick={() => toast.error('No se pudo guardar', { id: 'guardar', description: 'Revisa tu conexión e inténtalo de nuevo.' })}>Error</Button>
      <Button tone="plain" onClick={() => toast.dismiss()}>Cerrar todos</Button>
    </div>
  </>
);
