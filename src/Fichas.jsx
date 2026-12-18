import { Checkbox } from './Checkbox.jsx';
import { Skeleton } from './Skeleton.jsx';

/* Las filas de una DataTable como fichas, para el teléfono (2.6.0). No es
   pública: la dibuja DataTable con `mobile="cards"`.

   Una tabla de registros (una fila es una cosa: un reporte, una cuenta) se lee
   mejor de arriba abajo que deslizando ocho columnas de lado. Cada columna dice
   dónde va con `mobile`:

     'title'    el nombre de la ficha; por omisión, la primera con rótulo
     'actions'  a la derecha del nombre; por omisión, las últimas sin rótulo
     'hidden'   no se muestra en el teléfono
     (nada)     rótulo a la izquierda y valor a la derecha

   Lo que no tiene rótulo y va antes del nombre (una casilla) lo acompaña. */
function repartir(columns) {
  const visibles = columns.filter((c) => c.mobile !== 'hidden');
  const iTitulo = Math.max(0, visibles.findIndex((c) => c.mobile === 'title') >= 0
    ? visibles.findIndex((c) => c.mobile === 'title')
    : visibles.findIndex((c) => c.label));
  const r = { antes: [], titulo: visibles[iTitulo], datos: [], acciones: [] };
  visibles.forEach((c, i) => {
    if (i === iTitulo) return;
    if (c.mobile === 'actions' || (!c.label && i > iTitulo)) r.acciones.push(c);
    else if (!c.label) r.antes.push(c);
    else r.datos.push(c);
  });
  return r;
}

const valor = (c, fila) => (c.render ? c.render(fila) : fila[c.key]);

/* El orden, que en la tabla está en las cabeceras: una lista con cada columna
   ordenable en sus dos sentidos. */
function Orden({ columns, sort, onSortChange }) {
  const ordenables = columns.filter((c) => c.sortable && typeof c.label === 'string');
  if (!onSortChange || ordenables.length === 0) return null;
  const actual = ordenables.some((c) => c.key === sort?.key) ? `${sort.key}|${sort.dir}` : '';
  return (
    <label className="hrl-fichas__orden">
      <span>Ordenar por</span>
      <select
        className="hrl-select-mini"
        value={actual}
        onChange={(e) => {
          const [key, dir] = e.target.value.split('|');
          onSortChange(key ? { key, dir } : { key: null, dir: null });
        }}
      >
        <option value="">Como llegó</option>
        {ordenables.flatMap((c) => [
          <option key={`${c.key}-asc`} value={`${c.key}|asc`}>{`${c.label} ↑`}</option>,
          <option key={`${c.key}-desc`} value={`${c.key}|desc`}>{`${c.label} ↓`}</option>,
        ])}
      </select>
    </label>
  );
}

export function Fichas({ columns, rows, sort, onSortChange, rowKey, rowClass, empty, loading, loadingRows, changing, legend, seleccion }) {
  const { antes, titulo, datos, acciones } = repartir(columns);

  return (
    <div className={`hrl-fichas${changing ? ' hrl-fichas--cambiando' : ''}`}>
      <div className="hrl-fichas__barra">
        {seleccion && rows.length > 0 && !loading && (
          <Checkbox checked={seleccion.estado === 'todas'} onChange={seleccion.todas} label="Seleccionar todas" />
        )}
        <Orden columns={columns} sort={sort} onSortChange={onSortChange} />
      </div>

      {loading ? (
        <div className="hrl-fichas__lista" aria-hidden="true">
          {Array.from({ length: loadingRows }, (_, i) => (
            <div className="hrl-ficha" key={i}><Skeleton width="60%" /><Skeleton width="100%" /><Skeleton width="80%" /></div>
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="hrl-table__empty">{empty ?? 'Sin registros.'}</div>
      ) : (
        /* role="list": Safari deja de anunciar la lista si no lleva viñetas. */
        <ul className="hrl-fichas__lista" role="list">
          {rows.map((fila, i) => {
            const clave = rowKey ? rowKey(fila) : i;
            const marcada = seleccion?.tiene(clave);
            return (
              <li key={clave} className={['hrl-ficha', rowClass?.(fila), marcada && 'hrl-ficha--elegida'].filter(Boolean).join(' ')}>
                <div className="hrl-ficha__cabeza">
                  {seleccion && <Checkbox checked={marcada} onChange={(v) => seleccion.alternar(clave, v)} aria-label={`Seleccionar: ${seleccion.nombre(fila, clave)}`} />}
                  {antes.map((c) => <span key={c.key}>{valor(c, fila)}</span>)}
                  <div className="hrl-ficha__titulo">{titulo && valor(titulo, fila)}</div>
                  {acciones.map((c) => <div key={c.key} className="hrl-ficha__acciones">{valor(c, fila)}</div>)}
                </div>
                {datos.length > 0 && (
                  <dl className="hrl-ficha__datos">
                    {datos.map((c) => (
                      <div key={c.key}>
                        <dt>{c.label}</dt>
                        <dd>{valor(c, fila)}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {legend && <div className="hrl-legend">{legend}</div>}
    </div>
  );
}
