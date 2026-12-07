import { useState } from 'react';
import { DateField } from '../src/index.js';

export default { title: 'Primitivos / DateField' };

export const Basico = () => {
  const [fecha, setFecha] = useState('2026-12-06');
  return (
    <div style={{ maxWidth: 320 }}>
      <DateField label="Fecha de registro" value={fecha} onChange={setFecha} min="2026-01-01" max="2027-12-31" hint={fecha ? `Valor: ${fecha}` : 'Sin fecha'} />
    </div>
  );
};
