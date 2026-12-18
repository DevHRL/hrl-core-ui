import { useEffect, useRef, useState } from 'react';
import { Icon } from './icons.jsx';

/* Una celda que se corrige en el sitio (2.5.0): se lee como texto; con un
   clic, Intro o F2 se vuelve campo. Intro o salir del campo guarda, Esc
   descarta. Para corregir una cifra suelta sin abrir un formulario.

     <EditableCell value={fila.camas} label={`Camas de ${fila.servicio}`} kind="number"
                   onSave={(v) => guardar(fila.id, v)} validate={(v) => v < 0 && 'No puede ser negativo'} />

     value     lo que se muestra y con lo que empieza el campo
     label     qué es (para el lector de pantalla y el botón)
     kind      text | number
     onSave    recibe el valor nuevo; si devuelve una promesa, la celda
               espera y, si falla, vuelve al valor anterior con el error
     validate  devuelve el texto del error o nada
     format    cómo se muestra el valor (el campo siempre edita el crudo)
     disabled  solo lectura

   En el teléfono, el campo pide el teclado numérico si `kind` es number. */
export function EditableCell({ value, label, kind = 'text', onSave, validate, format = (v) => v, disabled = false, placeholder = '—' }) {
  const [editando, setEditando] = useState(false);
  const [borrador, setBorrador] = useState('');
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const campo = useRef(null);
  const boton = useRef(null);

  useEffect(() => {
    if (editando) campo.current?.select();
  }, [editando]);

  const abrir = () => {
    if (disabled) return;
    setBorrador(value == null ? '' : String(value));
    setError(null);
    setEditando(true);
  };
  const salir = () => {
    setEditando(false);
    requestAnimationFrame(() => boton.current?.focus());
  };
  const guardar = async () => {
    const crudo = kind === 'number' ? (borrador.trim() === '' ? null : Number(borrador)) : borrador;
    if (kind === 'number' && crudo != null && Number.isNaN(crudo)) {
      setError('Escriba un número.');
      return;
    }
    const problema = validate?.(crudo);
    if (problema) {
      setError(problema);
      return;
    }
    if (crudo === value || (crudo == null && value == null)) {
      salir();
      return;
    }
    try {
      setGuardando(true);
      await onSave?.(crudo);
      salir();
    } catch (e) {
      setError(e?.message ?? 'No se pudo guardar.');
    } finally {
      setGuardando(false);
    }
  };

  if (!editando) {
    return (
      <button
        ref={boton}
        type="button"
        className="hrl-celda-editable"
        onClick={abrir}
        onKeyDown={(e) => e.key === 'F2' && abrir()}
        disabled={disabled}
        aria-label={`${label}: ${value == null || value === '' ? 'vacío' : format(value)}. Editar`}
      >
        <span>{value == null || value === '' ? placeholder : format(value)}</span>
        {!disabled && <Icon name="sh-pencil" size={13} className="hrl-celda-editable__lapiz" />}
      </button>
    );
  }

  return (
    <span className={`hrl-celda-editable__campo${error ? ' hrl-celda-editable__campo--error' : ''}`}>
      <input
        ref={campo}
        type="text"
        inputMode={kind === 'number' ? 'decimal' : undefined}
        value={borrador}
        aria-label={label}
        aria-invalid={error ? true : undefined}
        aria-busy={guardando || undefined}
        disabled={guardando}
        onChange={(e) => {
          setBorrador(e.target.value);
          setError(null);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            guardar();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            salir();
          }
        }}
        onBlur={() => !guardando && guardar()}
      />
      {error && (
        <span className="hrl-celda-editable__error" role="alert">
          {error}
        </span>
      )}
    </span>
  );
}
