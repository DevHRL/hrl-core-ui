/* Una sección de la página pública (módulo landing, 2.2.0), con su ancla.

     id           el ancla (#equipo): la usan los enlaces de PublicShell; la
                  cabecera fija no la tapa (scroll-margin)
     eyebrow      una línea corta sobre el título
     title        el título (h2)
     description  un párrafo bajo el título
     actions      nodos a la derecha del título (ver todo, descargar)
     tone         'default' sobre el fondo de la página · 'band' en una franja
                  blanca de borde a borde, para alternar
     align        'start' · 'center' (el encabezado centrado) */
export function Section({ id, eyebrow, title, description, actions, tone = 'default', align = 'start', children }) {
  const idTitulo = id ? `${id}-titulo` : undefined;
  return (
    <section
      id={id}
      className={`hrl-publico__seccion${tone === 'band' ? ' hrl-publico__seccion--franja' : ''}`}
      aria-labelledby={title ? idTitulo : undefined}
    >
      <div className="hrl-publico__contenedor">
        {(title || eyebrow || description || actions) && (
          <div className={`hrl-publico__encabezado${align === 'center' ? ' hrl-publico__encabezado--centro' : ''}`}>
            <div className="hrl-publico__encabezado-textos">
              {eyebrow && <p className="hrl-publico__antetitulo">{eyebrow}</p>}
              {title && <h2 id={idTitulo} className="hrl-publico__titulo">{title}</h2>}
              {description && <p className="hrl-publico__descripcion">{description}</p>}
            </div>
            {actions && <div className="hrl-publico__encabezado-acciones">{actions}</div>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
