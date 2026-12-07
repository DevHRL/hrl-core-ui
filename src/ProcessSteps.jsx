import { Icon } from './icons.jsx';

/* Un trámite explicado en pasos, para la página pública (módulo landing,
   2.2.0): la versión grande de ProgressSteps. Numerado, no se pulsa: cuenta
   cómo es el recorrido, no en qué punto está alguien.

     steps        { title, description?, icon? }[]
     orientation  'horizontal' (en columnas; en pantallas angostas, en lista)
                  · 'vertical'
     label        nombre de la lista para el lector de pantalla */
export function ProcessSteps({ steps = [], orientation = 'horizontal', label = 'Pasos del trámite' }) {
  return (
    <ol className={`hrl-proceso hrl-proceso--${orientation === 'vertical' ? 'vertical' : 'horizontal'}`} aria-label={label}>
      {steps.map((p, i) => (
        <li key={p.title} className="hrl-proceso__paso">
          <span className="hrl-proceso__marca" aria-hidden="true">
            {p.icon ? <Icon name={p.icon} size={20} /> : i + 1}
          </span>
          <div className="hrl-proceso__texto">
            <h3 className="hrl-proceso__titulo">
              <span className="hrl-oculto-visual">{`Paso ${i + 1}: `}</span>
              {p.title}
            </h3>
            {p.description && <p className="hrl-proceso__descripcion">{p.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
