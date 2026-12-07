import { Icon } from './icons.jsx';

/* Documentos para descargar (módulo landing, 2.2.0): reglamentos, formatos,
   guías. Cada fila es un enlace entero, con el tipo y el peso a la vista para
   que nadie descargue a ciegas.

     items  { title, href, description?, format? ('PDF', 'DOCX'), size? ('1,2 MB'),
              updated? (texto), download? (true o un nombre de archivo) }[]
     label  nombre de la lista para el lector de pantalla
     empty  lo que se dice cuando no hay documentos */
export function DocumentList({ items = [], label = 'Documentos', empty = 'Todavía no hay documentos publicados.' }) {
  if (!items.length) return <p className="hrl-documentos__vacio">{empty}</p>;
  return (
    <ul className="hrl-documentos" aria-label={label}>
      {items.map((d) => {
        const datos = [d.format, d.size, d.updated].filter(Boolean).join(' · ');
        return (
          <li key={d.href}>
            <a className="hrl-documentos__fila" href={d.href} download={d.download === true ? '' : d.download || undefined}>
              <span className="hrl-documentos__icono" aria-hidden="true">
                <Icon name="sh-doc" size={20} />
              </span>
              <span className="hrl-documentos__texto">
                <span className="hrl-documentos__titulo">{d.title}</span>
                {d.description && <span className="hrl-documentos__descripcion">{d.description}</span>}
                {datos && <span className="hrl-documentos__datos">{datos}</span>}
              </span>
              <span className="hrl-documentos__accion" aria-hidden="true">
                <Icon name="sh-export" size={18} />
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
