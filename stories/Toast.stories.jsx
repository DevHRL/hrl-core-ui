import { useState } from 'react';
import { Button, Toast } from '../src/index.js';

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

/* 2.4.0: con acción. Pasa el puntero por encima o tabula hasta él: se detiene
   mientras tanto y, al salir, sigue con el tiempo que le quedaba. */
export const ConAccion = () => {
  const [mensaje, setMensaje] = useState(null);
  const [ultimo, setUltimo] = useState('—');
  return (
    <>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <Button tone="danger" onClick={() => setMensaje('Se archivó el reporte de octubre')}>Archivar</Button>
        <span>Última acción: {ultimo}</span>
      </div>
      <Toast
        message={mensaje}
        onClose={() => setMensaje(null)}
        action={{ label: 'Deshacer', onClick: () => setUltimo('deshecho') }}
      />
    </>
  );
};

export const MensajeLargo = () => {
  const [mensaje, setMensaje] = useState(null);
  return (
    <>
      <Button onClick={() => setMensaje('El reporte de Centro Quirúrgico de octubre se envió a Estadística, Planeamiento y Epidemiología')}>
        Enviar
      </Button>
      <Toast message={mensaje} onClose={() => setMensaje(null)} />
    </>
  );
};
