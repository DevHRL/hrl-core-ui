import { useState } from 'react';
import { BulkBar, Button, DataTable, EditableCell, FilterChips, PaginatedTable } from '../src/index.js';

export default { title: 'Datos / Tablas nuevas' };

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const FILAS = ['Pediatría', 'Maternidad', 'UTIN', 'UCIN', 'Ginecología', 'Cirugía', 'UCI Cirugía', 'Psiquiatría', 'Infectología', 'Oncología', 'Medicina', 'Traumatología'].map(
  (s, i) => ({ id: i + 1, servicio: s, estado: i % 3 ? 'enviado' : 'pendiente', ...Object.fromEntries(MESES.map((m, k) => [m, (i * 7 + k * 3) % 40])) }),
);

/* Primera columna fija y selección: en un teléfono, la tabla se desliza de
   lado y el servicio queda a la vista. */
export const SeleccionYColumnaFija = () => {
  const [elegidas, setElegidas] = useState([]);
  const [filtro, setFiltro] = useState('todos');
  const filas = filtro === 'todos' ? FILAS : FILAS.filter((f) => f.estado === filtro);
  const columnas = [
    { key: 'servicio', label: 'Servicio', sticky: true },
    ...MESES.map((m) => ({ key: m, label: m, align: 'right', numeric: true })),
  ];
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <FilterChips
        label="Estado"
        value={filtro}
        onChange={setFiltro}
        options={[
          { value: 'todos', label: 'Todos', count: FILAS.length },
          { value: 'pendiente', label: 'Pendientes', count: FILAS.filter((f) => f.estado === 'pendiente').length },
          { value: 'enviado', label: 'Enviados', count: FILAS.filter((f) => f.estado === 'enviado').length },
          { value: 'observado', label: 'Observados', count: 0 },
        ]}
      />
      <PaginatedTable columns={columnas} rows={filas} rowKey={(f) => f.id} selectable selected={elegidas} onSelectionChange={setElegidas} rowLabel={(f) => f.servicio} />
      <BulkBar count={elegidas.length} onClear={() => setElegidas([])} label={(n) => `${n} ${n === 1 ? 'servicio elegido' : 'servicios elegidos'}`}>
        <Button tone="ghost" size="sm">Exportar</Button>
        <Button tone="danger" size="sm" holdToConfirm onClick={() => setElegidas([])}>Quitar</Button>
      </BulkBar>
    </div>
  );
};

export const CeldaEditable = () => {
  const [filas, setFilas] = useState(FILAS.slice(0, 5).map((f) => ({ id: f.id, servicio: f.servicio, camas: f.Ene })));
  return (
    <DataTable
      columns={[
        { key: 'servicio', label: 'Servicio' },
        {
          key: 'camas',
          label: 'Camas',
          align: 'right',
          render: (f) => (
            <EditableCell
              value={f.camas}
              kind="number"
              label={`Camas de ${f.servicio}`}
              validate={(v) => (v == null ? 'Escriba la cantidad.' : v < 0 ? 'No puede ser negativo.' : null)}
              onSave={(v) => new Promise((ok) => setTimeout(() => {
                setFilas((fs) => fs.map((x) => (x.id === f.id ? { ...x, camas: v } : x)));
                ok();
              }, 400))}
            />
          ),
        },
      ]}
      rows={filas}
      rowKey={(f) => f.id}
    />
  );
};

/* Por debajo de 600 px (o en un teléfono en horizontal), cada fila es una
   ficha. En una pantalla ancha es la tabla de siempre. */
export const FichasEnElTelefono = () => {
  const [sort, setSort] = useState({ key: 'servicio', dir: 'asc' });
  return (
    <PaginatedTable
      mobile="cards"
      sort={sort}
      onSortChange={setSort}
      columns={[
        { key: 'servicio', label: 'Servicio', sortable: true, render: (f) => <Button tone="link">{f.servicio}</Button> },
        { key: 'estado', label: 'Estado', sortable: true },
        { key: 'Ene', label: 'Enero', align: 'right', numeric: true, sortable: true },
        { key: 'accion', label: '', align: 'right', render: () => <Button tone="ghost" size="sm">Abrir</Button> },
      ]}
      rows={FILAS}
      rowKey={(f) => f.id}
    />
  );
};
