import { useId, useMemo, useRef, useState } from 'react';
import { Icon } from './icons.jsx';
import { Capa, useEsTelefono } from './Capa.jsx';

/* Lista desplegable con buscador (2.5.0): para elegir entre muchas opciones
   (los 37 servicios, las unidades, los diagnósticos), donde un <select> obliga
   a recorrerlas todas. Con pocas, `Input kind="select"` sigue siendo mejor.

     <Combobox label="Servicio" options={[{ value, label, group?, hint? }]} value={v} onChange={setV} />

     options      [{ value, label, group?, hint? }] o cadenas
     value        el valor elegido (o null)
     onChange     recibe el valor
     placeholder  el texto del botón sin nada elegido
     searchPlaceholder  el del buscador
     empty        lo que se dice cuando la búsqueda no encuentra nada
     clearable    deja quitar la elección
     error, hint, required, id, disabled, labelHidden   como en Input

   La búsqueda no distingue mayúsculas ni tildes y busca en todo el texto. Se
   recorre con las flechas, Intro elige, Esc cierra y devuelve el foco. En el
   teléfono se abre como hoja desde abajo, con el buscador arriba. */

const normalizar = (t) => String(t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function Combobox({
  label = 'Opción',
  options = [],
  value = null,
  onChange,
  placeholder = 'Elegir…',
  searchPlaceholder = 'Buscar',
  empty = 'Ninguna opción coincide con la búsqueda.',
  clearable = false,
  required = false,
  error,
  hint,
  id,
  disabled = false,
  labelHidden = false,
}) {
  const base = useId();
  const idBoton = id ?? `${base}-boton`;
  const idLista = `${base}-lista`;
  const idError = error ? `${base}-error` : undefined;
  const idPista = hint ? `${base}-pista` : undefined;
  const boton = useRef(null);
  const lista = useRef(null);
  const telefono = useEsTelefono();
  const [abierto, setAbierto] = useState(false);
  const [consulta, setConsulta] = useState('');
  const [activo, setActivo] = useState(0);

  const opciones = useMemo(() => options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o)), [options]);
  const filtradas = useMemo(() => {
    const q = normalizar(consulta.trim());
    return q ? opciones.filter((o) => normalizar(`${o.label} ${o.hint ?? ''} ${o.group ?? ''}`).includes(q)) : opciones;
  }, [opciones, consulta]);
  const elegida = opciones.find((o) => o.value === value);

  const abrir = () => {
    setConsulta('');
    setActivo(Math.max(0, opciones.findIndex((o) => o.value === value)));
    setAbierto(true);
  };
  const cerrar = () => {
    setAbierto(false);
    boton.current?.focus();
  };
  const elegir = (o) => {
    onChange?.(o.value);
    cerrar();
  };
  const ver = (i) => lista.current?.querySelector(`[data-indice="${i}"]`)?.scrollIntoView?.({ block: 'nearest' });

  const tecla = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const n = filtradas.length;
      if (!n) return;
      const sig = e.key === 'ArrowDown' ? (activo + 1) % n : (activo - 1 + n) % n;
      setActivo(sig);
      ver(sig);
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      const sig = e.key === 'Home' ? 0 : filtradas.length - 1;
      setActivo(sig);
      ver(sig);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtradas[activo]) elegir(filtradas[activo]);
    }
  };

  let grupoAnterior = null;

  return (
    <div className={['hrl-field', error && 'hrl-field--error', disabled && 'hrl-field--deshabilitado'].filter(Boolean).join(' ')}>
      <span id={`${base}-etiqueta`} className={labelHidden ? 'hrl-oculto-visual' : 'hrl-field__label'}>
        {label}
        {required && <span className="hrl-field__req">*</span>}
      </span>
      <button
        ref={boton}
        id={idBoton}
        type="button"
        className="hrl-field__wrap hrl-combo__disparador"
        onClick={() => (abierto ? cerrar() : abrir())}
        onKeyDown={(e) => {
          if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !abierto) {
            e.preventDefault();
            abrir();
          }
        }}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={abierto}
        aria-labelledby={`${base}-etiqueta ${idBoton}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={[idError, idPista].filter(Boolean).join(' ') || undefined}
      >
        <span className={elegida ? 'hrl-combo__valor' : 'hrl-combo__valor hrl-combo__valor--vacio'}>{elegida ? elegida.label : placeholder}</span>
        <Icon name="sh-chevron-down" size={16} style={{ color: 'var(--subtle-foreground)', flex: '0 0 auto' }} />
      </button>
      {error && (
        <span className="hrl-field__error" id={idError}>
          <Icon name="sh-crit" size={15} />
          {error}
        </span>
      )}
      {hint && (
        <span className="hrl-field__hint" id={idPista}>
          {hint}
        </span>
      )}

      {abierto && (
        <Capa ancla={boton} onClose={cerrar} titulo={label} className="hrl-combo">
          <div className="hrl-combo__buscar">
            <Icon name="sh-search" size={16} style={{ color: 'var(--subtle-foreground)', flex: '0 0 auto' }} />
            <input
              className="hrl-combo__entrada"
              type="text"
              role="combobox"
              aria-expanded="true"
              aria-controls={idLista}
              aria-activedescendant={filtradas[activo] ? `${idLista}-${activo}` : undefined}
              aria-autocomplete="list"
              aria-label={`${searchPlaceholder}: ${label}`}
              placeholder={searchPlaceholder}
              value={consulta}
              autoFocus
              /* En el teléfono, el teclado no tapa la lista si la hoja ya está arriba. */
              enterKeyHint="done"
              onChange={(e) => {
                setConsulta(e.target.value);
                setActivo(0);
              }}
              onKeyDown={tecla}
            />
          </div>
          <ul className={telefono ? 'hrl-combo__lista hrl-combo__lista--hoja' : 'hrl-combo__lista'} role="listbox" id={idLista} aria-label={label} ref={lista}>
            {filtradas.length === 0 && <li className="hrl-combo__vacio">{empty}</li>}
            {filtradas.map((o, i) => {
              const cabecera = o.group && o.group !== grupoAnterior ? o.group : null;
              grupoAnterior = o.group ?? null;
              return [
                cabecera && (
                  <li key={`g-${cabecera}`} className="hrl-combo__grupo" role="presentation">
                    {cabecera}
                  </li>
                ),
                <li
                  key={o.value}
                  id={`${idLista}-${i}`}
                  data-indice={i}
                  role="option"
                  aria-selected={o.value === value}
                  className={['hrl-combo__opcion', i === activo && 'hrl-combo__opcion--activa', o.value === value && 'hrl-combo__opcion--elegida'].filter(Boolean).join(' ')}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => elegir(o)}
                  onMouseMove={() => i !== activo && setActivo(i)}
                >
                  <span className="hrl-combo__texto">
                    {o.label}
                    {o.hint && <span className="hrl-combo__pista">{o.hint}</span>}
                  </span>
                  {o.value === value && <Icon name="sh-check" size={16} />}
                </li>,
              ];
            })}
          </ul>
          <p className="hrl-oculto-visual" aria-live="polite">
            {consulta ? `${filtradas.length} ${filtradas.length === 1 ? 'opción' : 'opciones'}` : ''}
          </p>
          {clearable && value != null && (
            <button
              type="button"
              className="hrl-btn hrl-btn--enlace hrl-combo__quitar"
              onClick={() => {
                onChange?.(null);
                cerrar();
              }}
            >
              Quitar la elección
            </button>
          )}
        </Capa>
      )}
    </div>
  );
}
