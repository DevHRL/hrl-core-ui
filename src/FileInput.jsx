import { useEffect, useId, useRef, useState } from 'react';
import { Button } from './Button.jsx';
import { Icon } from './icons.jsx';

/* Elegir un archivo: con el botón o soltándolo en la zona. El kit no sube
   nada; entrega el `File` y quien lo usa decide qué hacer con él.

     label     nombre del campo (req.)
     accept    como el atributo nativo: 'image/*', '.pdf,.docx'
     maxSize   bytes; un archivo más grande se rechaza con su motivo
     value     File | null
     onChange  (File | null) => void
     onReject  (motivo) => void, si además se quiere saber por qué no entró
     preview   'image' muestra la miniatura del archivo elegido

   El motivo de un rechazo (tipo o tamaño) se muestra como el `error` de
   cualquier campo, hasta que se elige otro archivo. Un `error` propio manda
   sobre él. */

function formatoTamano(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.0', '')} MB`;
}

/* Lo mismo que decide el navegador con `accept`, para lo que llega soltado
   (el diálogo del sistema ya filtra, la zona de soltar no). */
function aceptado(archivo, accept) {
  if (!accept) return true;
  const nombre = archivo.name.toLowerCase();
  const tipo = (archivo.type || '').toLowerCase();
  return accept.split(',').map((a) => a.trim().toLowerCase()).filter(Boolean).some((regla) => {
    if (regla.startsWith('.')) return nombre.endsWith(regla);
    if (regla.endsWith('/*')) return tipo.startsWith(regla.slice(0, -1));
    return tipo === regla;
  });
}

export function FileInput({
  label = 'Archivo',
  accept,
  maxSize,
  value = null,
  onChange,
  onReject,
  preview,
  buttonLabel = 'Elegir archivo',
  dropLabel = 'Arrastra el archivo aquí o',
  required = false,
  disabled = false,
  error,
  hint,
}) {
  const base = useId();
  const refInput = useRef(null);
  const refCampo = useRef(null);
  const [motivo, setMotivo] = useState(null);
  const [encima, setEncima] = useState(false);
  const [miniatura, setMiniatura] = useState(null);

  /* La miniatura es una URL temporal: se libera al cambiar de archivo. */
  useEffect(() => {
    if (preview !== 'image' || !value || !String(value.type).startsWith('image/')) {
      setMiniatura(null);
      return undefined;
    }
    const url = URL.createObjectURL(value);
    setMiniatura(url);
    return () => URL.revokeObjectURL(url);
  }, [value, preview]);

  const recibir = (archivo) => {
    if (!archivo) return;
    let rechazo = null;
    if (!aceptado(archivo, accept)) rechazo = `«${archivo.name}» no es de un tipo admitido.`;
    else if (maxSize && archivo.size > maxSize) rechazo = `«${archivo.name}» pesa ${formatoTamano(archivo.size)}; el máximo es ${formatoTamano(maxSize)}.`;
    setMotivo(rechazo);
    if (rechazo) {
      onReject?.(rechazo);
      return;
    }
    onChange?.(archivo);
  };

  const quitar = () => {
    setMotivo(null);
    if (refInput.current) refInput.current.value = '';
    onChange?.(null);
    /* El foco pasa al botón «Elegir archivo», que aparece en lugar de la ficha. */
    requestAnimationFrame(() => refCampo.current?.querySelector('[data-elegir]')?.focus());
  };

  const mensaje = error ?? motivo;
  const describe = [mensaje && `${base}-error`, hint && `${base}-pista`].filter(Boolean).join(' ') || undefined;

  return (
    <div ref={refCampo} className={`hrl-field${mensaje ? ' hrl-field--error' : ''}`}>
      <span id={`${base}-etiqueta`} className="hrl-field__label">
        {label}
        {required && <span className="hrl-field__req">*</span>}
      </span>

      {/* El control nativo queda oculto y fuera del Tab: lo abren los botones,
          que llevan el nombre del campo. Así hay un solo punto de tabulación. */}
      <input
        ref={refInput}
        type="file"
        className="hrl-oculto-visual"
        tabIndex={-1}
        aria-hidden="true"
        accept={accept}
        disabled={disabled}
        onChange={(e) => recibir(e.target.files?.[0])}
      />

      {value ? (
        <div className="hrl-archivo hrl-archivo--elegido">
          {miniatura ? (
            <img className="hrl-archivo__miniatura" src={miniatura} alt="" />
          ) : (
            <span className="hrl-archivo__icono" aria-hidden="true">
              <Icon name="sh-doc" size={20} />
            </span>
          )}
          <span className="hrl-archivo__datos">
            <span className="hrl-archivo__nombre">{value.name}</span>
            <span className="hrl-archivo__tamano">{formatoTamano(value.size)}</span>
          </span>
          {!disabled && (
            <>
              <Button
                tone="ghost"
                size="sm"
                aria-label={`Cambiar ${label}`}
                aria-describedby={describe}
                onClick={() => refInput.current?.click()}
              >
                Cambiar
              </Button>
              <button type="button" className="hrl-iconbtn" aria-label={`Quitar ${value.name}`} onClick={quitar}>
                <Icon name="sh-trash" size={16} />
              </button>
            </>
          )}
        </div>
      ) : (
        <div
          className={`hrl-archivo${encima ? ' hrl-archivo--encima' : ''}${disabled ? ' hrl-archivo--inactivo' : ''}`}
          onDragOver={(e) => {
            if (disabled) return;
            e.preventDefault();
            setEncima(true);
          }}
          onDragLeave={() => setEncima(false)}
          onDrop={(e) => {
            e.preventDefault();
            setEncima(false);
            if (!disabled) recibir(e.dataTransfer.files?.[0]);
          }}
        >
          <span className="hrl-archivo__icono" aria-hidden="true">
            <Icon name="sh-upload" size={20} />
          </span>
          <span className="hrl-archivo__texto">{dropLabel}</span>
          <Button
            tone="ghost"
            size="sm"
            data-elegir=""
            disabled={disabled}
            aria-label={`${buttonLabel}: ${label}${required ? ' (obligatorio)' : ''}`}
            aria-describedby={describe}
            onClick={() => refInput.current?.click()}
          >
            {buttonLabel}
          </Button>
        </div>
      )}

      {mensaje && (
        <span className="hrl-field__error" id={`${base}-error`}>
          <Icon name="sh-crit" size={15} />
          {mensaje}
        </span>
      )}
      {hint && <span className="hrl-field__hint" id={`${base}-pista`}>{hint}</span>}
    </div>
  );
}
