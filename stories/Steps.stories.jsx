import { useState } from 'react';
import { Steps } from '../src/index.js';

export default { title: 'Primitivos / Steps' };

export const Basico = () => {
  const [activo, setActivo] = useState('feb');
  return (
    <Steps
      active={activo}
      onChange={setActivo}
      steps={[
        { key: 'ene', title: 'Enero', status: 'ok' },
        { key: 'feb', title: 'Febrero', note: 'faltan 2 días', status: 'partial' },
        { key: 'mar', title: 'Marzo', status: 'empty' },
        { key: 'abr', title: 'Abril', note: 'no cuadra con el reporte', status: 'error' },
      ]}
    />
  );
};

/* Un trámite con orden (2.2.0): el paso que aún no se alcanza va con
   `disabled`; el que espera al comité, en `review`. */
export const TramiteConOrden = () => {
  const [activo, setActivo] = useState('datos');
  return (
    <Steps
      label="Registro del protocolo"
      summary
      active={activo}
      onChange={setActivo}
      steps={[
        { key: 'datos', title: 'Datos generales', note: 'Completo', status: 'ok' },
        { key: 'equipo', title: 'Equipo', note: 'Faltan 2 firmas', status: 'partial' },
        { key: 'etica', title: 'Comité de ética', note: 'Por revisar', status: 'review' },
        { key: 'envio', title: 'Envío', note: 'Disponible al terminar', status: 'empty', disabled: true },
      ]}
    />
  );
};
