import { useId, useLayoutEffect, useRef, useState } from 'react';
import { Tooltip } from './Tooltip.jsx';
import { Icon } from './icons.jsx';

/* Tipos que se delegan al control nativo del navegador: su selector (calendario,
   reloj, mes) ya es accesible y respeta el idioma del sistema. */
const NATIVOS = ['date', 'time', 'month'];

export function Input({
  label = 'Campo',
  kind = 'text',
  placeholder = '',
  required = false,
  searchIcon = false,
  hint,
  info,
  error,
  options = [],
  /* Alternativa a `options` cuando el desplegable necesita encabezados:
     [{ label, options: [{ value, label }] }]. Sin esto, un panel que
     necesita <optgroup> termina escribiendo el <select> a mano. */
  groups,
  value,
  onChange,
  autoComplete,
  /* Enfoca el campo al montarse: la primera casilla de un ingreso. */
  autoFocus = false,
  disabled = false,
  /* Dentro de una tabla el nombre del campo ya lo da la cabecera de la
     columna. La etiqueta sigue existiendo para los lectores de pantalla. */
  labelHidden = false,
  /* kind="textarea" (2.2.0): texto de varias líneas. `rows` es el alto
     inicial; con `maxLength` se ve un contador; con `autoGrow`, el campo
     crece con lo escrito en vez de mostrar su propia barra. */
  rows = 3,
  maxLength,
  autoGrow = false,
}) {
  const esSelect = kind === 'select';
  const esArea = kind === 'textarea';
  const refArea = useRef(null);
  /* El error y la pista se asocian al control: dentro de la etiqueta formaban
     parte de su nombre, pero un lector de pantalla no los anunciaba como lo
     que son, ni marcaba el campo como inválido. */
  const base = useId();
  /* El nombre del campo es su etiqueta y nada más: dentro del <label> también estaba
     el botón «Mostrar la contraseña», y el campo se llamaba «Contraseña * Mostrar la
     contraseña» (1.11.0-redesign.9). */
  const idEtiqueta = `${base}-etiqueta`;
  const idError = error ? `${base}-error` : undefined;
  const idPista = hint ? `${base}-pista` : undefined;
  const idContador = esArea && maxLength ? `${base}-contador` : undefined;
  const describe = [idError, idPista, idContador].filter(Boolean).join(' ') || undefined;

  /* Antes de pintar, para que el campo no dé un salto con cada letra. */
  useLayoutEffect(() => {
    const area = refArea.current;
    if (!esArea || !autoGrow || !area) return;
    area.style.height = 'auto';
    area.style.height = `${area.scrollHeight}px`;
  }, [esArea, autoGrow, value]);
  const [verClave, setVerClave] = useState(false);

  /* La aclaración va en tooltip y no en `hint`: una línea extra bajo un campo
     lo hace más alto que sus vecinos y descuadra la fila de filtros. */
  const etiquetaVisible = (
    <>
      {label}
      {required && <span className="hrl-field__req">*</span>}
      {info && (
        <Icon name="sh-info" size={14} style={{ color: 'var(--subtle-foreground)', flex: '0 0 auto' }} />
      )}
    </>
  );

  return (
    <label className={`hrl-field${error ? ' hrl-field--error' : ''}`}>
      {info ? (
        <Tooltip title={label} body={info} as="span">
          <span id={idEtiqueta} className="hrl-field__label" style={{ cursor: 'help' }}>
            {etiquetaVisible}
          </span>
        </Tooltip>
      ) : (
        <span id={idEtiqueta} className={labelHidden ? 'hrl-oculto-visual' : 'hrl-field__label'}>{etiquetaVisible}</span>
      )}

      {esArea ? (
        <span className="hrl-field__wrap hrl-field__wrap--area">
          <textarea
            ref={refArea}
            className="hrl-field__input hrl-field__area"
            rows={rows}
            maxLength={maxLength}
            disabled={disabled}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            autoComplete={autoComplete}
            autoFocus={autoFocus}
            aria-invalid={error ? true : undefined}
            aria-describedby={describe}
            style={autoGrow ? { resize: 'none', overflow: 'hidden' } : undefined}
          />
        </span>
      ) : esSelect ? (
        <select
          className="hrl-field__control"
          value={value}
          onChange={onChange}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describe}
        >
          {/* Una opción es una cadena (value y label coinciden) o
              {value, label} cuando el valor guardado no es el texto visible. */}
          {options.map((o) => {
            const value = typeof o === 'string' ? o : o.value;
            const label = typeof o === 'string' ? o : o.label;
            return (
              <option key={value} value={value}>
                {label}
              </option>
            );
          })}
          {groups?.map((g) => (
            <optgroup key={g.label} label={g.label}>
              {g.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      ) : (
        <span className="hrl-field__wrap">
          {searchIcon && (
            <Icon name="sh-search" size={17} style={{ color: 'var(--subtle-foreground)', flex: '0 0 auto' }} />
          )}
          {/* `number` va como texto con teclado numérico y no como
              type="number": el control nativo cambia de valor con la rueda del
              ratón, y en un formulario largo eso altera una cifra al
              desplazarse sin que nadie lo note. */}
          <input
            className="hrl-field__input"
            type={NATIVOS.includes(kind) ? kind : kind === 'password' && !verClave ? 'password' : 'text'}
            inputMode={kind === 'number' ? 'decimal' : undefined}
            style={kind === 'number' ? { textAlign: 'right' } : undefined}
            disabled={disabled}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            autoComplete={autoComplete}
            autoFocus={autoFocus}
            aria-labelledby={kind === 'password' ? idEtiqueta : undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={describe}
          />
          {/* Ver lo que se escribió evita errores al teclear una clave larga.
              No envía el formulario ni cambia lo escrito. */}
          {kind === 'password' && (
            <button
              type="button"
              className="hrl-field__ver"
              onClick={() => setVerClave((v) => !v)}
              aria-label={verClave ? 'Ocultar la contraseña' : 'Mostrar la contraseña'}
              aria-pressed={verClave}
              disabled={disabled}
            >
              <Icon name={verClave ? 'sh-eye-off' : 'sh-eye'} size={18} />
            </button>
          )}
        </span>
      )}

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
      {idContador && (
        <span className="hrl-field__hint hrl-field__contador" id={idContador}>
          {`${String(value ?? '').length} / ${maxLength}`}
        </span>
      )}
    </label>
  );
}
