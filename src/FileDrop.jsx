import { useId, useRef, useState } from 'react';
import { Icon } from './icons.jsx';

/* Zona para elegir o soltar archivos (2.5.0). No sube nada: entrega los
   archivos a quien la usa (`onFiles`), que decide qué hacer con ellos. Un
   componente del kit no hace fetch.

     <FileDrop label="Reporte del mes" accept=".xlsx" maxSize={10 * 1024 * 1024} onFiles={leer} />

     label     qué se sube
     accept    extensiones o tipos (".xlsx,.docx")
     multiple  más de un archivo
     maxSize   bytes; lo que pasa de ahí se rechaza y se dice por qué
     files     los archivos ya elegidos, para mostrarlos con su botón de quitar
     onRemove  quitar uno de `files`
     hint      qué se espera («El Excel de la plantilla del mes»)
     error     el problema con lo elegido (lo pone quien lee el archivo)
     disabled, busy (mientras se lee: gira y no acepta otro)

   En escritorio se puede arrastrar; en el teléfono no hay arrastre, y la zona
   es un botón grande que abre el selector del sistema (que ofrece también la
   cámara o los documentos). El control nativo está oculto, pero es el que
   recibe el foco: Tab, Espacio y los lectores de pantalla lo conocen. */

const tamano = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1).replace('.0', '')} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

function aceptado(archivo, accept) {
  if (!accept) return true;
  const nombre = archivo.name.toLowerCase();
  return accept.split(',').map((a) => a.trim().toLowerCase()).some((a) =>
    a.startsWith('.') ? nombre.endsWith(a) : a.endsWith('/*') ? archivo.type.startsWith(a.slice(0, -1)) : archivo.type === a,
  );
}

export function FileDrop({ label = 'Archivo', accept, multiple = false, maxSize, files = [], onFiles, onRemove, hint, error, disabled = false, busy = false }) {
  const base = useId();
  const entrada = useRef(null);
  const [encima, setEncima] = useState(false);
  const [rechazo, setRechazo] = useState(null);
  const bloqueado = disabled || busy;

  const recibir = (lista) => {
    const todos = [...(lista ?? [])];
    if (!todos.length) return;
    const elegidos = multiple ? todos : todos.slice(0, 1);
    const malos = elegidos.filter((a) => !aceptado(a, accept));
    const grandes = elegidos.filter((a) => maxSize && a.size > maxSize);
    const buenos = elegidos.filter((a) => !malos.includes(a) && !grandes.includes(a));
    const motivos = [
      malos.length && `${malos.map((a) => a.name).join(', ')}: no es del tipo pedido (${accept}).`,
      grandes.length && `${grandes.map((a) => a.name).join(', ')}: pesa más de ${tamano(maxSize)}.`,
    ].filter(Boolean);
    setRechazo(motivos.length ? motivos.join(' ') : null);
    if (buenos.length) onFiles?.(buenos);
  };

  const problema = error ?? rechazo;

  return (
    <div className={['hrl-subir', encima && 'hrl-subir--encima', problema && 'hrl-subir--error', bloqueado && 'hrl-subir--bloqueado'].filter(Boolean).join(' ')}>
      <label
        className="hrl-subir__zona"
        onDragOver={(e) => {
          if (bloqueado) return;
          e.preventDefault();
          setEncima(true);
        }}
        onDragLeave={() => setEncima(false)}
        onDrop={(e) => {
          e.preventDefault();
          setEncima(false);
          if (!bloqueado) recibir(e.dataTransfer?.files);
        }}
      >
        <input
          ref={entrada}
          className="hrl-oculto-visual"
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={bloqueado}
          aria-describedby={[hint && `${base}-pista`, problema && `${base}-error`].filter(Boolean).join(' ') || undefined}
          onChange={(e) => {
            recibir(e.target.files);
            e.target.value = '';
          }}
        />
        <span className="hrl-subir__icono">{busy ? <span className="hrl-field__girando" aria-hidden="true" /> : <Icon name="sh-upload" size={22} />}</span>
        <span className="hrl-subir__texto">
          <strong>{busy ? 'Leyendo el archivo…' : `Elegir ${multiple ? 'archivos' : 'un archivo'}`}</strong>
          <span className="hrl-subir__arrastre"> o arrastrarlo aquí</span>
          <span className="hrl-oculto-visual">: {label}</span>
        </span>
        {hint && (
          <span className="hrl-subir__pista" id={`${base}-pista`}>
            {hint}
            {maxSize ? ` Hasta ${tamano(maxSize)}.` : ''}
          </span>
        )}
      </label>

      {problema && (
        <span className="hrl-field__error" id={`${base}-error`} role="alert">
          <Icon name="sh-crit" size={15} />
          {problema}
        </span>
      )}

      {files.length > 0 && (
        <ul className="hrl-subir__lista" aria-label={`${label}: archivos elegidos`}>
          {files.map((a, i) => (
            <li key={`${a.name}-${i}`} className="hrl-subir__archivo">
              <Icon name="sh-doc" size={18} />
              <span className="hrl-subir__nombre">{a.name}</span>
              {a.size != null && <span className="hrl-subir__peso">{tamano(a.size)}</span>}
              {onRemove && (
                <button type="button" className="hrl-iconbtn" onClick={() => onRemove(a, i)} aria-label={`Quitar ${a.name}`} disabled={bloqueado}>
                  <Icon name="sh-close" size={16} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
