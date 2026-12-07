import { Children, useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from './icons.jsx';

/* Una fila de tarjetas que se desliza (módulo landing, 2.2.0): el equipo, los
   comités, las noticias. No avanza sola: la mueve quien la mira, con los
   botones, con el dedo o con la rueda (scroll-snap). Si las tarjetas caben,
   no hay botones y es una fila fija.

     label    de qué es la fila («Equipo de la oficina»): nombra el carrusel
     perView  cuántas tarjetas caben en escritorio (4 por defecto; 2 en
              tableta y 1 y un poco en el teléfono, para que se note que sigue)
     children las tarjetas (PersonCard u otras) */
export function PeopleCarousel({ label, perView = 4, children }) {
  const pista = useRef(null);
  const [bordes, setBordes] = useState({ inicio: true, fin: true });
  const tarjetas = Children.toArray(children);

  const medir = useCallback(() => {
    const el = pista.current;
    if (!el) return;
    setBordes({ inicio: el.scrollLeft <= 2, fin: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  }, []);

  useEffect(() => {
    const el = pista.current;
    if (!el) return undefined;
    medir();
    el.addEventListener('scroll', medir, { passive: true });
    const observador = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(medir);
    observador?.observe(el);
    return () => {
      el.removeEventListener('scroll', medir);
      observador?.disconnect();
    };
  }, [medir, tarjetas.length]);

  const mover = (sentido) => {
    const el = pista.current;
    if (!el) return;
    const suave = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: sentido * el.clientWidth * 0.9, behavior: suave ? 'smooth' : 'auto' });
  };

  const desliza = !(bordes.inicio && bordes.fin);

  return (
    <section className="hrl-carrusel" aria-roledescription="carrusel" aria-label={label} style={{ '--hrl-carrusel-por-vista': perView }}>
      <div ref={pista} className="hrl-carrusel__pista" tabIndex={desliza ? 0 : undefined}>
        {tarjetas.map((t, i) => (
          <div
            key={t.key ?? i}
            className="hrl-carrusel__elemento"
            role="group"
            aria-roledescription="elemento"
            aria-label={`${i + 1} de ${tarjetas.length}`}
          >
            {t}
          </div>
        ))}
      </div>
      {desliza && (
        <div className="hrl-carrusel__controles">
          <button type="button" className="hrl-iconbtn hrl-carrusel__boton" aria-label="Anteriores" disabled={bordes.inicio} onClick={() => mover(-1)}>
            <Icon name="sh-chevron" size={18} className="hrl-carrusel__atras" />
          </button>
          <button type="button" className="hrl-iconbtn hrl-carrusel__boton" aria-label="Siguientes" disabled={bordes.fin} onClick={() => mover(1)}>
            <Icon name="sh-chevron" size={18} />
          </button>
        </div>
      )}
    </section>
  );
}
