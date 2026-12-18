function nextSort(sort, columna) {
  const primero = columna.numeric ? "desc" : "asc";
  if (sort?.key === columna.key) {
    if (sort.dir === primero) return { key: columna.key, dir: primero === "asc" ? "desc" : "asc" };
    return { key: null, dir: null };
  }
  return { key: columna.key, dir: primero };
}
function sortRows(rows, sort, columns) {
  if (!sort?.key) return rows;
  const col = columns.find((c) => c.key === sort.key);
  const signo = sort.dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const va = a[sort.key];
    const vb = b[sort.key];
    if (col?.numeric) return (Number(va) - Number(vb)) * signo;
    return String(va ?? "").localeCompare(String(vb ?? ""), "es", { sensitivity: "base" }) * signo;
  });
}
export {
  nextSort,
  sortRows
};
//# sourceMappingURL=sort.js.map
