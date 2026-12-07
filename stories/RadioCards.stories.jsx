import { useState } from 'react';
import { RadioCards } from '../src/index.js';

export default { title: 'Primitivos / RadioCards' };

export const TipoDeRegistro = () => {
  const [tipo, setTipo] = useState('new');
  return (
    <div style={{ maxWidth: 640 }}>
      <RadioCards
        label="Tipo de registro"
        required
        value={tipo}
        onChange={setTipo}
        options={[
          { value: 'new', label: 'Protocolo nuevo', description: 'Primera presentación del estudio al comité.', icon: 'sh-doc' },
          { value: 'amend', label: 'Enmienda', description: 'Cambios a un protocolo ya aprobado.', icon: 'sh-pencil' },
          { value: 'renew', label: 'Renovación', description: 'Disponible cuando el protocolo vence.', icon: 'sh-refresh', disabled: true },
        ]}
        columns={3}
      />
    </div>
  );
};
