/* Primer clic: descendente en columnas numéricas, ascendente en texto.
   El segundo invierte. El tercero (2.4.0) vuelve al orden en que llegaron las
   filas: `{ key: null, dir: null }`. Antes no había forma de deshacer un orden
   sin recargar, y el orden original suele ser el que tiene sentido (por fecha,
   por servicio). Se devuelve un objeto y no null: quien lee `sort.key` sin
   `?.` no se rompe. */
export function nextSort(sort, columna) {
  const primero = columna.numeric ? 'desc' : 'asc';
  if (sort?.key === columna.key) {
    if (sort.dir === primero) return { key: columna.key, dir: primero === 'asc' ? 'desc' : 'asc' };
    return { key: null, dir: null };
  }
  return { key: columna.key, dir: primero };
}

export function sortRows(rows, sort, columns) {
  if (!sort?.key) return rows;
  const col = columns.find((c) => c.key === sort.key);
  const signo = sort.dir === 'asc' ? 1 : -1;

  return [...rows].sort((a, b) => {
    const va = a[sort.key];
    const vb = b[sort.key];
    if (col?.numeric) return (Number(va) - Number(vb)) * signo;
    return String(va ?? '').localeCompare(String(vb ?? ''), 'es', { sensitivity: 'base' }) * signo;
  });
}
