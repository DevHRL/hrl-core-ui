import { useRef } from 'react';
import { PALETTES } from './palettes.js';
import { Icon } from './icons.jsx';

/* Elegir la paleta de colores (2.6.0): un grupo de radios en dos columnas, cada
   opción con su muestra y su nombre. La usa el cajón de personalización.

     label     nombre del grupo, para el lector de pantalla
     options   { value, label, description, swatch: color[] }[] (PALETTES)
     value     la elegida
     onChange  (valor) => void

   Teclado: el de un grupo de radios, como SegmentedControl. La muestra enseña
   los colores de la paleta en claro, también con el modo oscuro puesto: es lo
   que distingue una de otra. La elegida lleva borde y un visto, no solo color. */
export function PalettePicker({ label = 'Paleta de colores', options = PALETTES, value, onChange }) {
  const refs = useRef([]);
  const indice = Math.max(0, options.findIndex((o) => o.value === value));

  const mover = (paso) => {
    const siguiente = (indice + paso + options.length) % options.length;
    onChange?.(options[siguiente].value);
    refs.current[siguiente]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="hrl-paletas"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); mover(1); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); mover(-1); }
      }}
    >
      {options.map((o, i) => {
        const elegida = i === indice;
        return (
          <button
            key={o.value}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={elegida}
            aria-label={o.description ? `${o.label}: ${o.description}` : o.label}
            tabIndex={elegida ? 0 : -1}
            className="hrl-paletas__opcion"
            onClick={() => onChange?.(o.value)}
          >
            <span className="hrl-paletas__muestra" aria-hidden="true">
              {o.swatch.map((color) => <span key={color} style={{ background: color }} />)}
            </span>
            <span className="hrl-paletas__nombre">
              {o.label}
              {elegida && <Icon name="sh-ok" size={16} />}
            </span>
          </button>
        );
      })}
    </div>
  );
}
