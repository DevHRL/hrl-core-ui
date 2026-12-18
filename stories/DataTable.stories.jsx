import { useState } from 'react';
import { DataTable, Badge, IconButton, sortRows } from '../src/index.js';

export default { title: 'Datos / DataTable' };

const FILAS = [
  { id: '00123', nombre: 'Elemento A', estado: 'ok', cantidad: 54 },
  { id: '00124', nombre: 'Elemento B', estado: 'warn', cantidad: 61 },
  { id: '00125', nombre: 'Elemento C', estado: 'crit', cantidad: 47 },
];

/* La columna del identificador es el enlace que abre el registro, más un
   botón de acción explícito al final de la fila — nunca la fila entera
   clicable (ver design.md § 3.4). */
const COLUMNAS = [
  { key: 'id', label: 'Código', render: (f) => <a href={`#/${f.id}`}>{f.id}</a> },
  { key: 'nombre', label: 'Nombre' },
  { key: 'cantidad', label: 'Cantidad', align: 'right' },
  {
    key: 'estado',
    label: 'Estado',
    render: (f) => <Badge label={f.estado === 'ok' ? 'Normal' : f.estado === 'warn' ? 'Revisar' : 'Crítico'} tone={f.estado} />,
  },
  {
    key: 'acciones',
    label: '',
    align: 'right',
    render: (f) => <IconButton icon="sh-eye" aria-label={`Ver registro ${f.id}`} />,
  },
];

export const Basico = () => <DataTable columns={COLUMNAS} rows={FILAS} />;

export const ConGrupos = () => (
  <DataTable
    columns={[
      { key: 'nombre', label: 'Nombre' },
      { key: 'ene', label: 'Ene', group: 'SIS', align: 'right' },
      { key: 'feb', label: 'Feb', group: 'SIS', align: 'right' },
      { key: 'mar', label: 'Ene', group: 'Privado', align: 'right' },
    ]}
    rows={[{ nombre: 'Total', ene: 12, feb: 15, mar: 3 }]}
  />
);

export const Ordenable = () => {
  const [sort, setSort] = useState({ key: 'nombre', dir: 'asc' });
  return (
    <DataTable
      columns={[
        { key: 'nombre', label: 'Nombre', sortable: true },
        { key: 'cantidad', label: 'Cantidad', sortable: true, align: 'right' },
      ]}
      rows={FILAS}
      sort={sort}
      onSortChange={setSort}
    />
  );
};

export const Cargando = () => <DataTable columns={COLUMNAS} rows={[]} loading loadingRows={3} />;

export const Vacio = () => (
  <DataTable columns={COLUMNAS} rows={[]} empty="Sin registros para el periodo seleccionado." />
);

/* 2.4.0: más de diez filas y la cabecera se fija sola (`stickyHeader` 'auto').
   La tabla se desplaza dentro de su caja; con Tab se llega a la caja y las
   flechas la desplazan. */
const MUCHAS = Array.from({ length: 40 }, (_, i) => ({
  id: String(200 + i).padStart(5, '0'),
  nombre: `Elemento ${i + 1}`,
  estado: ['ok', 'warn', 'crit'][i % 3],
  cantidad: (i * 37) % 90,
}));

export const CabeceraFija = () => {
  const [sort, setSort] = useState({ key: null, dir: null });
  const columnas = COLUMNAS.map((c) => (c.key === 'nombre' || c.key === 'cantidad' ? { ...c, sortable: true, numeric: c.key === 'cantidad' } : c));
  return (
    <DataTable
      columns={columnas}
      rows={sortRows(MUCHAS, sort, columnas)}
      sort={sort}
      onSortChange={setSort}
      rowKey={(f) => f.id}
      legend="Tercer clic en una columna: vuelve al orden original."
    />
  );
};
