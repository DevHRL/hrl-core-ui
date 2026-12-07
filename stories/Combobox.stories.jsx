import { useState } from 'react';
import { Combobox, MultiCombobox, Dialog, Button, Stack } from '../src/index.js';

export default { title: 'Primitivos / Combobox' };

const INSTITUCIONES = [
  { value: 1, label: 'Hospital Regional de Loreto', description: 'Iquitos · Gobierno Regional' },
  { value: 2, label: 'Universidad Nacional de la Amazonía Peruana', description: 'UNAP' },
  { value: 3, label: 'Universidad Científica del Perú', description: 'UCP' },
  { value: 4, label: 'Instituto Nacional de Salud', description: 'Lima · MINSA' },
  { value: 5, label: 'Dirección Regional de Salud Loreto', description: 'DIRESA' },
  { value: 6, label: 'Hospital III Iquitos', description: 'EsSalud' },
];

const PERSONAS = ['Ana Torres', 'Luis Ríos', 'María Pérez', 'José Núñez', 'Rosa Vásquez', 'Óscar Díaz'].map((n, i) => ({ value: i + 1, label: n }));

export const Simple = () => {
  const [valor, setValor] = useState(null);
  return (
    <div style={{ maxWidth: 420 }}>
      <Combobox
        label="Institución"
        required
        clearable
        options={INSTITUCIONES}
        value={valor}
        onChange={(v) => setValor(v)}
        placeholder="Elige la institución"
        searchPlaceholder="Buscar institución…"
        hint="Se busca sin tildes: «amazonia» encuentra «Amazonía»."
      />
    </div>
  );
};

export const ConGruposYCrear = () => {
  const [opciones, setOpciones] = useState([
    { label: 'Salud materna', options: [{ value: 'anemia', label: 'Anemia en gestantes' }, { value: 'prenatal', label: 'Control prenatal' }] },
    { label: 'Enfermedades tropicales', options: [{ value: 'dengue', label: 'Dengue' }, { value: 'malaria', label: 'Malaria' }] },
  ]);
  const [valor, setValor] = useState('dengue');
  return (
    <div style={{ maxWidth: 420 }}>
      <Combobox
        label="Línea de investigación"
        groups={opciones}
        value={valor}
        onChange={(v) => setValor(v)}
        onCreate={(texto) => {
          const nueva = { value: texto, label: texto };
          setOpciones((g) => [...g.slice(0, -1), { ...g[g.length - 1], options: [...g[g.length - 1].options, nueva] }]);
          setValor(texto);
        }}
        createLabel="Registrar línea"
      />
    </div>
  );
};

export const Multiple = () => {
  const [valor, setValor] = useState([1, 4]);
  return (
    <div style={{ maxWidth: 420 }}>
      <MultiCombobox label="Coinvestigadores" options={PERSONAS} value={valor} onChange={setValor} max={4} hint="Hasta cuatro." />
    </div>
  );
};

export const DentroDeUnDialogo = () => {
  const [abierto, setAbierto] = useState(false);
  const [valor, setValor] = useState(null);
  return (
    <>
      <Button onClick={() => setAbierto(true)}>Nuevo convenio</Button>
      {abierto && (
        <Dialog title="Nuevo convenio" maxWidth={520} onClose={() => setAbierto(false)}>
          <Stack gap={4}>
            <Combobox label="Institución" options={INSTITUCIONES} value={valor} onChange={(v) => setValor(v)} />
            <p style={{ margin: 0 }}>Esc cierra primero la lista y después el diálogo.</p>
          </Stack>
        </Dialog>
      )}
    </>
  );
};
