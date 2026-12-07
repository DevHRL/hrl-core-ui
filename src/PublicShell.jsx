import { useEffect, useId, useState } from 'react';
import { HrlLogo } from './HrlLogo.jsx';
import { Icon, Sprite } from './icons.jsx';
import { readTheme } from './theme.js';
import { cx } from './variants.js';

/* Marco de la página pública de un sistema (módulo landing, 2.2.0): cabecera
   fija con el logo del hospital, anclas a las secciones, una acción principal
   (normalmente «Ingresar») y el pie. Es el pariente público de AppShell: los
   mismos tokens, el mismo logo y el mismo «Saltar al contenido».

     brand     nombre del sistema, junto al logo
     links     { href, label }[]: anclas a las secciones (#equipo) o rutas.
               La del ancla visible se marca sola (aria-current)
     cta       { label, href?, onClick? }: la acción de la cabecera
     footer    { columns?: { title, links?: {href,label}[], children? }[], legal? }
     themeKey  clave del modo oscuro (la de AppShell): la portada respeta lo
               que la persona eligió dentro del sistema
     linkComponent  el enlace del enrutador, para las rutas (como en AppShell)

   Por debajo de 900 px las anclas pasan a un menú desplegable bajo la
   cabecera. */

export const ID_CONTENIDO_PUBLICO = 'contenido-principal';

function Enlace({ as: Componente, href, children, ...resto }) {
  if (Componente && href && !href.startsWith('#')) return <Componente href={href} {...resto}>{children}</Componente>;
  return <a href={href} {...resto}>{children}</a>;
}

export function PublicShell({ brand, links = [], cta, footer, themeKey, linkComponent, logo, children }) {
  const [activa, setActiva] = useState(null);
  const [menu, setMenu] = useState(false);
  const idMenu = useId();

  /* El tema que la persona eligió dentro del sistema, sin escribir nada. */
  useEffect(() => {
    if (themeKey) document.documentElement.dataset.temaHrl = readTheme(themeKey);
  }, [themeKey]);

  /* El ancla de la sección que ocupa la parte alta de la ventana. */
  useEffect(() => {
    const anclas = links.map((l) => l.href).filter((h) => h?.startsWith('#') && h.length > 1);
    const secciones = anclas.map((h) => document.getElementById(h.slice(1))).filter(Boolean);
    if (!secciones.length || typeof IntersectionObserver === 'undefined') return undefined;
    const observador = new IntersectionObserver(
      (entradas) => {
        const visible = entradas.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActiva(`#${visible.target.id}`);
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    secciones.forEach((s) => observador.observe(s));
    return () => observador.disconnect();
  }, [links]);

  useEffect(() => {
    if (!menu) return undefined;
    const alTeclear = (e) => e.key === 'Escape' && setMenu(false);
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [menu]);

  const accion = cta && (
    cta.href ? (
      <Enlace as={linkComponent} href={cta.href} className="hrl-btn hrl-btn--cta hrl-publico__cta" onClick={cta.onClick}>
        {cta.label}
      </Enlace>
    ) : (
      <button type="button" className="hrl-btn hrl-btn--cta hrl-publico__cta" onClick={cta.onClick}>
        {cta.label}
      </button>
    )
  );

  const anclas = (clase) =>
    links.map((l) => (
      <Enlace
        key={l.href}
        as={linkComponent}
        href={l.href}
        className={clase}
        aria-current={activa === l.href ? 'location' : undefined}
        onClick={() => setMenu(false)}
      >
        {l.label}
      </Enlace>
    ));

  return (
    <div className={cx('hrl-nuevo', 'hrl-publico')}>
      <Sprite />
      <a className="hrl-saltar" href={`#${ID_CONTENIDO_PUBLICO}`}>Saltar al contenido</a>

      <header className="hrl-publico__cabecera">
        <div className="hrl-publico__barra">
          <a className="hrl-publico__marca" href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0 }); }}>
            {logo === undefined ? <HrlLogo width={168} /> : logo}
            {brand && <span className="hrl-publico__sistema">{brand}</span>}
          </a>
          {links.length > 0 && (
            <nav className="hrl-publico__nav" aria-label="Secciones de la página">
              {anclas('hrl-publico__ancla')}
            </nav>
          )}
          <div className="hrl-publico__acciones">
            {accion}
            {links.length > 0 && (
              <button
                type="button"
                className="hrl-iconbtn hrl-publico__menu"
                aria-expanded={menu}
                aria-controls={idMenu}
                aria-label={menu ? 'Cerrar el menú' : 'Abrir el menú'}
                onClick={() => setMenu((v) => !v)}
              >
                <Icon name={menu ? 'sh-close' : 'sh-lines'} size={20} />
              </button>
            )}
          </div>
        </div>
        {links.length > 0 && (
          <nav id={idMenu} className="hrl-publico__desplegable" aria-label="Secciones de la página" hidden={!menu}>
            {anclas('hrl-publico__desplegable-ancla')}
          </nav>
        )}
      </header>

      <main id={ID_CONTENIDO_PUBLICO} tabIndex={-1} className="hrl-publico__contenido">
        {children}
      </main>

      {footer && (
        <footer className="hrl-publico__pie">
          <div className="hrl-publico__contenedor">
            {footer.columns?.length > 0 && (
              <div className="hrl-publico__pie-columnas">
                <div className="hrl-publico__pie-marca">
                  <HrlLogo width={150} />
                  {brand && <p>{brand}</p>}
                </div>
                {footer.columns.map((c) => (
                  <div key={c.title} className="hrl-publico__pie-columna">
                    <h2>{c.title}</h2>
                    {c.links && (
                      <ul>
                        {c.links.map((l) => (
                          <li key={l.href}>
                            <Enlace as={linkComponent} href={l.href}>{l.label}</Enlace>
                          </li>
                        ))}
                      </ul>
                    )}
                    {c.children}
                  </div>
                ))}
              </div>
            )}
            {footer.legal && <p className="hrl-publico__legal">{footer.legal}</p>}
          </div>
        </footer>
      )}
    </div>
  );
}
