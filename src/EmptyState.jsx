import { Icon } from './icons.jsx';
import { Button } from './Button.jsx';

/* `action` (2.5.0): { label, onClick, icon? }, la salida del vacío («Subir el
   reporte», «Quitar los filtros»). Un estado vacío que explica por qué y no
   ofrece qué hacer deja a la persona buscando el botón en otra parte. Para
   más de una acción, siguen yendo como `children`. */

export function EmptyState({ icon = 'sh-lines', tone = 'var(--subtle-foreground)', title, body, action, children }) {
  return (
    <div className="hrl-empty">
      <span className="hrl-empty__icon" style={{ '--tone': tone }}>
        <Icon name={icon} size={30} />
      </span>
      <strong className="hrl-empty__title">{title}</strong>
      {body && <p className="hrl-empty__body">{body}</p>}
      {action && (
        <Button tone="blue" icon={action.icon} onClick={action.onClick} className="hrl-empty__accion">
          {action.label}
        </Button>
      )}
      {children}
    </div>
  );
}
