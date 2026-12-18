/* Filtros rápidos con su cuenta (2.5.0): «Todos 37 · Pendientes 5 ·
   Enviados 32». Cada chip dice cuántos registros deja ver, así se sabe antes
   de pulsar si hay algo. Un chip con 0 se ve, pero apagado: que no haya
   nada también es información.

     <FilterChips label="Estado" options={[{ value: 'todos', label: 'Todos', count: 37 }, …]}
                  value={filtro} onChange={setFiltro} />

     multiple  varios a la vez (`value` es entonces una lista)

   En una pantalla estrecha la fila no salta de línea: se desliza de lado,
   con un desvanecido en el borde que dice que hay más. */
export function FilterChips({ label = 'Filtros', options = [], value, onChange, multiple = false }) {
  const activo = (v) => (multiple ? (value ?? []).includes(v) : value === v);
  const alternar = (v) => {
    if (!multiple) return onChange?.(v);
    const lista = value ?? [];
    return onChange?.(lista.includes(v) ? lista.filter((x) => x !== v) : [...lista, v]);
  };

  return (
    <div className="hrl-filtros-chips" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className={`hrl-chip${activo(o.value) ? ' hrl-chip--activo' : ''}${o.count === 0 ? ' hrl-chip--vacio' : ''}`}
          aria-pressed={activo(o.value)}
          onClick={() => alternar(o.value)}
        >
          <span>{o.label}</span>
          {o.count != null && (
            <span className="hrl-chip__cuenta">
              {o.count.toLocaleString('es-PE')}
              <span className="hrl-oculto-visual"> {o.count === 1 ? 'registro' : 'registros'}</span>
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
