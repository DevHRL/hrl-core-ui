import { useEffect, useId, useRef, useState } from 'react';
import { Icon } from './icons.jsx';

/* Secciones que se pliegan (2.5.0): preguntas frecuentes, el detalle de una
   ficha, opciones avanzadas de un formulario. Lo plegado no se borra: sigue
   en la página, oculto, y el navegador lo encuentra con Ctrl+F
   (`hidden="until-found"` donde se admite).

     <Accordion items={[{ id, title, content, meta? }]} />

     multiple    varias abiertas a la vez (por omisión, sí)
     defaultOpen ids abiertos al empezar
     open, onOpenChange  para controlarlo desde fuera
     headingLevel  el nivel del título (3 por omisión), para que la página
                   conserve su jerarquía */
/* React escribe `hidden` como booleano y no conoce `beforematch`: el valor
   «until-found» y el evento se ponen a mano. Sin soporte del navegador queda
   como un `hidden` normal. */
function Panel({ id, idBoton, abierto, onEncontrado, children }) {
  const ref = useRef(null);
  const aviso = useRef(onEncontrado);
  aviso.current = onEncontrado;
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (abierto) el.removeAttribute('hidden');
    else el.setAttribute('hidden', 'until-found');
    const encontrado = () => aviso.current();
    el.addEventListener('beforematch', encontrado);
    return () => el.removeEventListener('beforematch', encontrado);
  }, [abierto]);
  return (
    <div ref={ref} id={id} role="region" aria-labelledby={idBoton} className="hrl-acordeon__panel" hidden={abierto ? undefined : true}>
      {children}
    </div>
  );
}

export function Accordion({ items = [], multiple = true, defaultOpen = [], open, onOpenChange, headingLevel = 3 }) {
  const base = useId();
  const [propios, setPropios] = useState(defaultOpen);
  const abiertos = open ?? propios;
  const Titulo = `h${headingLevel}`;

  const alternar = (id) => {
    const ya = abiertos.includes(id);
    const nuevos = ya ? abiertos.filter((x) => x !== id) : multiple ? [...abiertos, id] : [id];
    if (open == null) setPropios(nuevos);
    onOpenChange?.(nuevos);
  };

  return (
    <div className="hrl-acordeon">
      {items.map((it) => {
        const abierto = abiertos.includes(it.id);
        const idPanel = `${base}-${it.id}-panel`;
        const idBoton = `${base}-${it.id}-boton`;
        return (
          <div key={it.id} className={`hrl-acordeon__item${abierto ? ' hrl-acordeon__item--abierto' : ''}`}>
            <Titulo className="hrl-acordeon__titulo">
              <button type="button" id={idBoton} className="hrl-acordeon__boton" aria-expanded={abierto} aria-controls={idPanel} onClick={() => alternar(it.id)}>
                <span className="hrl-acordeon__texto">{it.title}</span>
                {it.meta && <span className="hrl-acordeon__meta">{it.meta}</span>}
                <Icon name="sh-chevron-down" size={18} className="hrl-acordeon__flecha" />
              </button>
            </Titulo>
            <Panel id={idPanel} idBoton={idBoton} abierto={abierto} onEncontrado={() => alternar(it.id)}>
              {it.content}
            </Panel>
          </div>
        );
      })}
    </div>
  );
}
