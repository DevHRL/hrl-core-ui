import { Icon } from './icons.jsx';
import { Enlace } from './Enlace.jsx';

/* Una sección de la página.

   Desde 1.11.0 la tarjeta es blanca, sin borde, con esquina de 22 px y una
   sombra difusa; la cabecera es el título (17 px, negrita) con su descripción
   debajo, y a la misma altura el estado (`meta`) y la acción (`actions`). La
   barra de color y la baldosa del icono de la versión anterior ya no se
   dibujan: la nueva interfaz distingue las secciones por su título y su
   contenido, no por un color. `accent` e `icon` se siguen aceptando para no
   romper a quien los pasa; `accent` aún fija `--accent` dentro de la tarjeta,
   que es lo que usan sus enlaces y su paginador.

   El título es un `h2` por defecto: va bajo el `h1` de la página (PageHeader)
   y un lector de pantalla recorre los títulos por nivel. Una tarjeta dentro de
   otra sección pide `headingLevel={3}`. El nivel no cambia el aspecto.

     meta       el estado de lo que muestra la sección: insignias o chips
     actions    la acción propia de la sección, al extremo derecho
     flush      el cuerpo va de borde a borde (una tabla); la cabecera conserva su relleno
     wide       ocupa siempre el ancho completo dentro de un Mosaic
     href · onOpen  (2.2.0) la tarjeta lleva a otra pantalla: el **título** pasa
                a ser el enlace (o el botón, con `onOpen`) y al extremo aparece
                la flecha. La tarjeta entera no es el enlace (§ 3.4): lo que
                hay dentro (una tabla, botones) sigue siendo usable
     linkComponent  el enlace del enrutador, como en AppShell */
export function Card({
  title = 'Sección',
  subtitle,
  total,
  accent,
  meta,
  actions,
  flush = false,
  wide = false,
  headingLevel = 2,
  href,
  onOpen,
  linkComponent,
  children,
}) {
  const abre = Boolean(href || onOpen);
  const Titulo = `h${Math.min(6, Math.max(2, Number(headingLevel) || 2))}`;
  const clases = ['hrl-section', flush && 'hrl-section--flush', wide && 'hrl-section--ancha'].filter(Boolean).join(' ');

  return (
    <section className={clases} style={accent ? { '--accent': accent } : undefined}>
      <div className="hrl-section__head">
        <div className="hrl-section__textos">
          <Titulo className="hrl-section__title">
            {href ? (
              <Enlace as={linkComponent} href={href} className="hrl-section__abrir" onClick={onOpen}>
                {title}
              </Enlace>
            ) : onOpen ? (
              <button type="button" className="hrl-section__abrir" onClick={onOpen}>
                {title}
              </button>
            ) : (
              title
            )}
            {total && <span className="hrl-section__total"> · {total}</span>}
          </Titulo>
          {subtitle && <p className="hrl-section__subtitle">{subtitle}</p>}
        </div>
        {meta && <div className="hrl-section__meta">{meta}</div>}
        {actions && <div className="hrl-section__acciones">{actions}</div>}
        {/* La flecha repite el título para el puntero; el teclado y el lector
            ya tienen el enlace del título, así que queda fuera de ambos. */}
        {abre && (
          <span
            className="hrl-section__flecha"
            aria-hidden="true"
            onClick={(e) => e.currentTarget.parentElement.querySelector('.hrl-section__abrir')?.click()}
          >
            <Icon name="sh-arrow-right" size={18} />
          </span>
        )}
      </div>
      {children}
    </section>
  );
}
