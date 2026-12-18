import { useId, useState } from 'react';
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
  /* Lo que se comprobó y está bien (2.4.0): «Código disponible», «Las
     contraseñas coinciden». Un texto, no solo un color; `true` marca el borde
     sin texto. Si hay `error`, manda el error. */
  success,
  /* Se está comprobando lo escrito contra el servidor (2.5.0): «¿el usuario
     ya existe?». Gira un indicador dentro del campo y se anuncia; el texto,
     si es una cadena, reemplaza a «Comprobando…». */
  checking,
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
  /* Se lee y se puede copiar, pero no cambiar (2.4.0): un dato que ya quedó
     registrado. Se ve distinto de `disabled`, que dice «ahora no se puede». */
  readOnly = false,
  /* El id del control (2.4.0): lo que necesita ErrorSummary para llevar el
     foco al campo con el error. Sin él, uno propio. */
  id,
  /* Dentro de una tabla el nombre del campo ya lo da la cabecera de la
     columna. La etiqueta sigue existiendo para los lectores de pantalla. */
  labelHidden = false,
}) {
  const esSelect = kind === 'select';
  /* El error y la pista se asocian al control: dentro de la etiqueta formaban
     parte de su nombre, pero un lector de pantalla no los anunciaba como lo
     que son, ni marcaba el campo como inválido. */
  const base = useId();
  /* El nombre del campo es su etiqueta y nada más: dentro del <label> también estaba
     el botón «Mostrar la contraseña», y el campo se llamaba «Contraseña * Mostrar la
     contraseña» (1.11.0-redesign.9). */
  const idEtiqueta = `${base}-etiqueta`;
  const idControl = id ?? `${base}-control`;
  const idError = error ? `${base}-error` : undefined;
  const conExito = Boolean(success) && !error && !checking;
  const idComprobando = checking ? `${base}-comprobando` : undefined;
  const idExito = conExito && typeof success === 'string' ? `${base}-exito` : undefined;
  const idPista = hint ? `${base}-pista` : undefined;
  const describe = [idError, idComprobando, idExito, idPista].filter(Boolean).join(' ') || undefined;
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
    <label
      className={[
        'hrl-field',
        error && 'hrl-field--error',
        conExito && 'hrl-field--exito',
        disabled && 'hrl-field--deshabilitado',
        readOnly && !disabled && 'hrl-field--lectura',
      ].filter(Boolean).join(' ')}
    >
      {info ? (
        <Tooltip title={label} body={info} as="span">
          <span id={idEtiqueta} className="hrl-field__label" style={{ cursor: 'help' }}>
            {etiquetaVisible}
          </span>
        </Tooltip>
      ) : (
        <span id={idEtiqueta} className={labelHidden ? 'hrl-oculto-visual' : 'hrl-field__label'}>{etiquetaVisible}</span>
      )}

      {esSelect ? (
        <select
          id={idControl}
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
            id={idControl}
            className="hrl-field__input"
            type={NATIVOS.includes(kind) ? kind : kind === 'password' && !verClave ? 'password' : 'text'}
            inputMode={kind === 'number' ? 'decimal' : undefined}
            style={kind === 'number' ? { textAlign: 'right' } : undefined}
            disabled={disabled}
            readOnly={readOnly}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            autoComplete={autoComplete}
            autoFocus={autoFocus}
            aria-labelledby={kind === 'password' ? idEtiqueta : undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={describe}
            aria-busy={checking ? true : undefined}
          />
          {checking && <span className="hrl-field__girando" aria-hidden="true" />}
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
      {checking && (
        <span className="hrl-field__hint" id={idComprobando} role="status">
          {typeof checking === 'string' ? checking : 'Comprobando…'}
        </span>
      )}
      {idExito && (
        <span className="hrl-field__exito" id={idExito}>
          <Icon name="sh-ok" size={15} />
          {success}
        </span>
      )}
      {hint && (
        <span className="hrl-field__hint" id={idPista}>
          {hint}
        </span>
      )}
    </label>
  );
}
