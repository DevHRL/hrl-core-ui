import { useId, useRef } from 'react';
import { Icon } from './icons.jsx';

/* Una opción entre pocas cuando cada una necesita explicarse: «Protocolo
   nuevo» y «Enmienda» no se distinguen por el nombre, sino por la línea que
   dice cuándo usar cada una. Para opciones cortas que se entienden solas,
   `SegmentedControl`; para muchas, `Input kind="select"` o `Combobox`.

     label     nombre del grupo (req.)
     options   { value, label, description?, icon?, disabled? }[]
     value     el valor elegido
     onChange  (valor) => void
     columns   tarjetas por fila (2 por defecto); en pantallas angostas, una

   Es un grupo de radios (role="radiogroup"): Tab entra a la elegida y sale del
   grupo; las flechas cambian la elección con salto de un extremo al otro,
   como en `SegmentedControl`. */
export function RadioCards({
  label = 'Opciones',
  options = [],
  value,
  onChange,
  columns = 2,
  required = false,
  disabled = false,
  error,
  hint,
}) {
  const base = useId();
  const refs = useRef([]);
  const habilitadas = options.map((o, i) => (o.disabled || disabled ? -1 : i)).filter((i) => i >= 0);
  const indice = options.findIndex((o) => o.value === value);
  /* Sin nada elegido, la primera habilitada es la que recibe el Tab. */
  const tabulable = indice >= 0 ? indice : habilitadas[0];

  const mover = (paso) => {
    if (!habilitadas.length) return;
    const actual = habilitadas.indexOf(indice >= 0 ? indice : habilitadas[0]);
    const siguiente = habilitadas[(actual + paso + habilitadas.length) % habilitadas.length];
    onChange?.(options[siguiente].value);
    refs.current[siguiente]?.focus();
  };

  const describe = [error && `${base}-error`, hint && `${base}-pista`].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`hrl-field${error ? ' hrl-field--error' : ''}`}>
      <span id={`${base}-etiqueta`} className="hrl-field__label">
        {label}
        {required && <span className="hrl-field__req">*</span>}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={`${base}-etiqueta`}
        aria-describedby={describe}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        className="hrl-radiocards"
        style={{ '--columnas': columns }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); mover(1); }
          if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); mover(-1); }
        }}
      >
        {options.map((o, i) => {
          const elegida = i === indice;
          const inactiva = o.disabled || disabled;
          return (
            <button
              key={String(o.value)}
              ref={(el) => { refs.current[i] = el; }}
              type="button"
              role="radio"
              aria-checked={elegida}
              aria-describedby={o.description ? `${base}-desc-${i}` : undefined}
              tabIndex={i === tabulable ? 0 : -1}
              disabled={inactiva}
              className={`hrl-radiocard${elegida ? ' hrl-radiocard--on' : ''}`}
              onClick={() => onChange?.(o.value)}
            >
              {o.icon && (
                <span className="hrl-radiocard__icono" aria-hidden="true">
                  <Icon name={o.icon} size={18} />
                </span>
              )}
              <span className="hrl-radiocard__texto">
                <span className="hrl-radiocard__titulo">{o.label}</span>
                {o.description && (
                  <span className="hrl-radiocard__desc" id={`${base}-desc-${i}`}>{o.description}</span>
                )}
              </span>
              <span className="hrl-radiocard__marca" aria-hidden="true" />
            </button>
          );
        })}
      </div>
      {error && (
        <span className="hrl-field__error" id={`${base}-error`}>
          <Icon name="sh-crit" size={15} />
          {error}
        </span>
      )}
      {hint && <span className="hrl-field__hint" id={`${base}-pista`}>{hint}</span>}
    </div>
  );
}
