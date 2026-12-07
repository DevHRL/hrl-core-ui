import { backdropForHour, LOGIN_BACKDROPS } from './LoginScreen.jsx';
import { Mascot } from './Mascot.jsx';
import { cx } from './variants.js';

/* La portada de la página pública (módulo landing, 2.2.0): el titular, lo
   que el sistema hace por quien llega y sus acciones.

     eyebrow      una línea corta sobre el titular (la oficina, el hospital)
     title        el titular (h1)
     description  un párrafo
     actions      nodos (Button). Sobre la banda o la fachada, `tone="cta"`
                  sale en blanco y `tone="ghost"` con borde claro, como en PageBanner
     aside        nodo a la derecha (una imagen, cifras). Sin él, `mascot`
     mascot       un estado de Mascot para que Dr. Mochi acompañe
     backdrop     'band' (por defecto) el degradado verde de PageBanner con sus
                  ondas · 'none' tarjeta blanca · 'auto' la fachada del
                  hospital según la hora · o una fachada fija ('dawn'…'night') */
export function Hero({ id = 'inicio', eyebrow, title, description, actions, aside, mascot, backdrop = 'band' }) {
  const fachada = backdrop === 'auto' ? backdropForHour(new Date().getHours()) : LOGIN_BACKDROPS.includes(backdrop) ? backdrop : null;
  const fondo = fachada ? 'fachada' : backdrop === 'none' ? 'plano' : 'banda';
  const lado = aside ?? (mascot ? <Mascot state={mascot} size="xl" /> : null);

  return (
    <section id={id} className="hrl-publico__seccion hrl-hero-seccion" aria-labelledby={`${id}-titulo`}>
      <div className="hrl-publico__contenedor">
        <div className={cx('hrl-hero', `hrl-hero--${fondo}`, fachada && `hrl-hero--${fachada}`)}>
          <div className="hrl-hero__texto">
            {eyebrow && <p className="hrl-hero__antetitulo">{eyebrow}</p>}
            <h1 id={`${id}-titulo`} className="hrl-hero__titulo">{title}</h1>
            {description && <p className="hrl-hero__descripcion">{description}</p>}
            {actions && <div className="hrl-hero__acciones">{actions}</div>}
          </div>
          {lado && <div className="hrl-hero__lado">{lado}</div>}
          {fondo === 'banda' && (
            <svg className="hrl-banda__ondas" viewBox="0 0 1200 72" preserveAspectRatio="none" aria-hidden="true" focusable="false">
              <path d="M0 40 C200 10 400 70 600 40 S1000 10 1200 35 V72 H0Z" />
              <path d="M0 52 C250 30 450 75 700 50 S1050 30 1200 50 V72 H0Z" />
              <path d="M0 62 C300 50 600 75 900 60 S1100 52 1200 60 V72 H0Z" />
            </svg>
          )}
        </div>
      </div>
    </section>
  );
}
