import { useState } from 'react';
import { Drawer, Button, Input, Badge, Stack } from '../src/index.js';

export default { title: 'Capas flotantes / Drawer' };

/* Se monta con createPortal en document.body: solo se ve sirviendo la
   historia en el navegador (`ladle serve`). */
export const Filtros = () => {
  const [abierto, setAbierto] = useState(false);
  const [estado, setEstado] = useState('Todos');
  return (
    <>
      <Button tone="ghost" onClick={() => setAbierto(true)}>Más filtros</Button>
      {abierto && (
        <Drawer
          title="Filtros"
          subtitle="Se aplican a la tabla de protocolos"
          onClose={() => setAbierto(false)}
          footer={
            <>
              <Button tone="ghost" onClick={() => setEstado('Todos')}>Limpiar</Button>
              <Button onClick={() => setAbierto(false)}>Aplicar</Button>
            </>
          }
        >
          <Stack gap={4}>
            <Input label="Buscar" searchIcon placeholder="Título o código" />
            <Input
              label="Estado"
              kind="select"
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
              options={['Todos', 'En revisión', 'Aprobado', 'Observado']}
            />
          </Stack>
        </Drawer>
      )}
    </>
  );
};

export const Detalle = () => {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <Button onClick={() => setAbierto(true)}>Ver protocolo</Button>
      {abierto && (
        <Drawer
          title="PI-2026-014"
          subtitle="Prevalencia de anemia en gestantes"
          width={520}
          actions={<Badge label="En revisión" tone="warn" />}
          onClose={() => setAbierto(false)}
        >
          <p style={{ margin: 0, lineHeight: 'var(--leading-normal)' }}>
            Estudio observacional en el servicio de Gineco-Obstetricia. Pendiente del dictamen del comité de ética.
          </p>
        </Drawer>
      )}
    </>
  );
};
