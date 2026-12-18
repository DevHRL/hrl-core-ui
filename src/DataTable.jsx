import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Tooltip } from './Tooltip.jsx';
import { Icon } from './icons.jsx';
import { nextSort } from './sort.js';
import { SkeletonRows } from './Skeleton.jsx';
import { ROWS_PER_PAGE } from './paginate.js';
import { Fichas } from './Fichas.jsx';
import { useEsTelefono } from './Capa.jsx';

/* La flecha de orden: un solo triángulo cuando la columna manda el orden y
   los dos, más tenues, cuando todavía se puede ordenar por ella. */
function FlechaOrden({ estado }) {
  const activo = estado === 'asc' || estado === 'desc';
  return (
    <Icon
      name={activo ? 'sh-chevron-down' : 'sh-sort'}
      size={13}
      style={{
        color: activo ? 'var(--primary-text)' : 'var(--subtle-foreground)',
        flex: '0 0 auto',
        transform: estado === 'asc' ? 'rotate(180deg)' : undefined,
      }}
    />
  );
}

/* Tramos de la fila de grupos: columnas contiguas con el mismo `group` se
   funden en una sola celda. Una columna sin grupo deja su tramo en blanco,
   para que cada rótulo quede exactamente encima de las columnas que abarca. */
function tramosDeGrupo(columns) {
  const tramos = [];
  for (const c of columns) {
    const ultimo = tramos.at(-1);
    if (ultimo && c.group && ultimo.group === c.group) ultimo.span += 1;
    else tramos.push({ group: c.group ?? null, span: 1, key: c.key, ayuda: c.groupTooltip });
  }
  return tramos;
}

/* Más filas que esto y la cabecera se fija: es una página (ROWS_PER_PAGE). Una
   tabla paginada nunca llega, y así no cambia nada de lo que ya se veía bien. */
const FILAS_FIJAS = ROWS_PER_PAGE;

/* La casilla de la cabecera: marcada si están todas, a medias si hay algunas.
   `indeterminate` no existe como atributo, solo como propiedad. */
function CasillaTodas({ estado, onChange }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = estado === 'algunas';
  }, [estado]);
  return (
    <input
      ref={ref}
      type="checkbox"
      className="hrl-table__casilla"
      checked={estado === 'todas'}
      onChange={(e) => onChange(e.target.checked)}
      aria-label="Seleccionar todas las filas de la vista"
    />
  );
}

/* Si la tabla es más ancha que su caja y cuánto queda por ver a la derecha
   (2.6.0). De ahí salen tres cosas: la caja se puede enfocar y desplazar con
   el teclado, el borde se difumina mientras queda algo al costado y, en el
   teléfono, la primera columna se queda a la vista.

   Lo que cambia mientras se desliza se escribe en el elemento y no en el
   estado de React: repintar la tabla por cada cuadro la traba.

   Fijar la primera columna la angosta, y con eso una tabla justa puede llegar a
   caber: se recuerda el ancho en que desbordó y no se desdice hasta que cambie,
   o alternaría sin fin entre las dos formas. */
function useDesborde(ref) {
  const [desborda, setDesborda] = useState(false);
  useLayoutEffect(() => {
    const caja = ref.current;
    if (!caja || typeof ResizeObserver === 'undefined') return undefined;
    let anchoDesbordado = null;
    const lado = () => caja.toggleAttribute('data-queda', caja.scrollWidth - caja.clientWidth - Math.abs(caja.scrollLeft) > 2);
    const medir = () => {
      const estilo = getComputedStyle(caja).overflowX;
      const pasa = caja.scrollWidth > caja.clientWidth + 1 && (estilo === 'auto' || estilo === 'scroll');
      if (pasa) anchoDesbordado = caja.clientWidth;
      else if (anchoDesbordado !== caja.clientWidth) anchoDesbordado = null;
      setDesborda(anchoDesbordado !== null);
      lado();
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(caja);
    if (caja.firstElementChild) ro.observe(caja.firstElementChild);
    caja.addEventListener('scroll', lado, { passive: true });
    return () => {
      ro.disconnect();
      caja.removeEventListener('scroll', lado);
    };
  }, [ref]);
  return desborda;
}

/* En el teléfono, una tabla de registros pasa a fichas con `mobile="cards"`
   (ver Fichas.jsx). Una matriz (meses en columnas) se queda como tabla: sus
   cifras se comparan de lado, y ahí ayuda la primera columna fija. */
export function DataTable({ mobile = 'scroll', ...props }) {
  const telefono = useEsTelefono();
  return mobile === 'cards' && telefono ? <TablaEnFichas {...props} /> : <Tabla {...props} />;
}

function TablaEnFichas({ selectable = false, selected = [], onSelectionChange, rowLabel, loading = false, loadingRows = 5, ...props }) {
  const { rows, rowKey } = props;
  const claves = selectable && rowKey ? rows.map(rowKey) : null;
  const seleccion = claves && {
    estado: claves.length && claves.every((k) => selected.includes(k)) ? 'todas' : 'algunas',
    tiene: (k) => selected.includes(k),
    nombre: (fila, k) => (rowLabel ? rowLabel(fila) : k),
    alternar: (k, marcar) => onSelectionChange?.(marcar ? [...selected, k] : selected.filter((x) => x !== k)),
    todas: (marcar) => {
      const resto = selected.filter((k) => !claves.includes(k));
      onSelectionChange?.(marcar ? [...resto, ...claves] : resto);
    },
  };
  return <Fichas {...props} loading={loading} loadingRows={loadingRows} seleccion={seleccion} />;
}

function Tabla({
  columns,
  rows,
  sort,
  onSortChange,
  rowKey,
  legend,
  empty,
  changing,
  rowClass,
  /* Mientras es true se pintan filas fantasma en lugar de la tabla vacía:
     así la altura no salta cuando llegan los datos. */
  loading = false,
  loadingRows = 5,
  /* Cabecera fija (2.4.0): 'auto' la fija cuando hay más filas que una página
     (FILAS_FIJAS); true siempre; false nunca. Con ella, la tabla se desplaza
     dentro de su caja (hasta el 70 % de la ventana) y la cabecera queda a la
     vista: en una tabla larga, a la fila 30 ya no se sabe qué columna es cuál.
     La caja ya desplazaba en horizontal, y un elemento fijo se fija contra la
     caja que desplaza, no contra la página: por eso la tabla larga necesita su
     propio desplazamiento vertical. */
  stickyHeader = 'auto',
  /* Selección de filas (2.5.0): una casilla al inicio de cada fila y otra en
     la cabecera para todas las de la vista. `selected` son las claves
     (`rowKey`) elegidas; `onSelectionChange` recibe la lista nueva. Las
     acciones sobre lo elegido van en BulkBar. `rowLabel(fila)` nombra cada
     casilla para el lector de pantalla («Seleccionar: Nutrición, octubre»). */
  selectable = false,
  selected = [],
  onSelectionChange,
  rowLabel,
}) {
  const conGrupos = columns.some((c) => c.group);
  const conCasilla = selectable && Boolean(rowKey);
  const claves = conCasilla && !loading ? rows.map(rowKey) : [];
  const elegidas = new Set(selected);
  const enVista = claves.filter((k) => elegidas.has(k)).length;
  const estadoTodas = !claves.length || enVista === 0 ? 'ninguna' : enVista === claves.length ? 'todas' : 'algunas';
  const alternarTodas = (marcar) => {
    const resto = selected.filter((k) => !claves.includes(k));
    onSelectionChange?.(marcar ? [...resto, ...claves] : resto);
  };
  const alternar = (k, marcar) => onSelectionChange?.(marcar ? [...selected, k] : selected.filter((x) => x !== k));
  /* Columna fija a la izquierda (2.5.0, `sticky` en la columna): en una tabla
     ancha, el nombre de la fila queda a la vista al desplazar. Solo la primera
     columna de datos; la casilla de selección, si la hay, va fija con ella. */
  const hayFija = columns[0]?.sticky === true;
  const claseFija = (i) => (hayFija && i === 0 ? (conCasilla ? 'hrl-table__fija hrl-table__fija--tras-casilla' : 'hrl-table__fija') : undefined);
  const caja = useRef(null);
  const desborda = useDesborde(caja);
  const fija = stickyHeader === true || (stickyHeader === 'auto' && !loading && rows.length > FILAS_FIJAS);

  return (
    <div
      ref={caja}
      className={['hrl-table-wrap', desborda && !conCasilla && 'hrl-table-wrap--desborda', changing && 'hrl-table-wrap--cambiando', fija && 'hrl-table-wrap--fija', (fija || hayFija) && 'hrl-table-wrap--desplaza'].filter(Boolean).join(' ')}
      /* Una caja que desplaza tiene que poder enfocarse, o con el teclado no
         se llega a lo que queda abajo (WCAG 2.1.1). */
      tabIndex={fija || hayFija || desborda ? 0 : undefined}
      role={fija || hayFija || desborda ? 'region' : undefined}
      aria-label={fija || hayFija || desborda ? 'Tabla con desplazamiento' : undefined}
    >
      <table className="hrl-table">
        <thead>
          {conGrupos && (
            <tr className="hrl-table__grupos">
              {conCasilla && <th className={hayFija ? 'hrl-table__casilla-celda hrl-table__fija' : 'hrl-table__casilla-celda'} aria-hidden="true" />}
              {tramosDeGrupo(columns).map((t) => (
                <th key={`grupo-${t.key}`} colSpan={t.span} scope={t.group ? 'colgroup' : undefined}>
                  {t.group && t.ayuda ? (
                    <Tooltip title={t.group} body={t.ayuda}>
                      <span className="hrl-table__head-cell">{t.group}</span>
                    </Tooltip>
                  ) : (
                    t.group
                  )}
                </th>
              ))}
            </tr>
          )}
          <tr>
            {conCasilla && (
              <th className={hayFija ? 'hrl-table__casilla-celda hrl-table__fija' : 'hrl-table__casilla-celda'}>
                <CasillaTodas estado={estadoTodas} onChange={alternarTodas} />
              </th>
            )}
            {columns.map((c, indice) => {
              const estado = sort?.key === c.key ? sort.dir : 'none';
              const contenido = (
                <span className="hrl-table__head-cell" style={{ justifyContent: c.align === 'right' ? 'flex-end' : undefined }}>
                  {c.label}
                  {c.sortable && <FlechaOrden estado={estado} />}
                </span>
              );
              return (
                <th
                  key={c.key}
                  className={claseFija(indice)}
                  style={{ width: c.width, textAlign: c.align ?? 'left' }}
                  aria-sort={estado === 'asc' ? 'ascending' : estado === 'desc' ? 'descending' : undefined}
                >
                  {c.sortable ? (
                    <button type="button" className="hrl-table__sort" onClick={() => onSortChange(nextSort(sort, c))}>
                      {c.tooltip ? (
                        <Tooltip title={c.label} body={c.tooltip} focusable={false}>
                          {contenido}
                        </Tooltip>
                      ) : (
                        contenido
                      )}
                    </button>
                  ) : c.tooltip ? (
                    <Tooltip title={c.label} body={c.tooltip}>{contenido}</Tooltip>
                  ) : (
                    contenido
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <SkeletonRows rows={loadingRows} columns={columns.length + (conCasilla ? 1 : 0)} />
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (conCasilla ? 1 : 0)} className="hrl-table__empty">
                {empty ?? 'Sin registros.'}
              </td>
            </tr>
          ) : (
            rows.map((fila, i) => {
              const clave = rowKey ? rowKey(fila) : i;
              const marcada = conCasilla && elegidas.has(clave);
              return (
                <tr
                  key={clave}
                  className={[rowClass?.(fila), marcada && 'hrl-fila--elegida'].filter(Boolean).join(' ') || undefined}
                  style={{ animationDelay: `${Math.min(i, 14) * 30}ms` }}
                >
                  {conCasilla && (
                    <td className={hayFija ? 'hrl-table__casilla-celda hrl-table__fija' : 'hrl-table__casilla-celda'}>
                      <input
                        type="checkbox"
                        className="hrl-table__casilla"
                        checked={marcada}
                        onChange={(e) => alternar(clave, e.target.checked)}
                        aria-label={`Seleccionar: ${rowLabel ? rowLabel(fila) : clave}`}
                      />
                    </td>
                  )}
                  {columns.map((c, indice) => (
                    <td key={c.key} className={claseFija(indice)} style={{ textAlign: c.align ?? 'left' }}>
                      {c.render ? c.render(fila) : fila[c.key]}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>

      {legend && <div className="hrl-legend">{legend}</div>}
    </div>
  );
}
