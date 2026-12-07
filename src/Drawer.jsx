import { useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './icons.jsx';
import { useExitAnimation } from './useExitAnimation.js';
import { useModalLayer } from './capas.js';

/* Cajón lateral: el mismo que usan las notificaciones y el perfil de
   `AppShell`, para el contenido del proyecto (filtros largos, el detalle de un
   registro sin salir de la tabla, un formulario corto).

   Es una capa modal como `Dialog` (§ 3.1): foco adentro, fondo inerte, Esc y
   clic fuera cierran, y el foco vuelve a quien lo abrió. Se monta en
   document.body por el mismo motivo que el diálogo.

   title     encabezado visible y nombre del cajón.
   subtitle  una línea bajo el título.
   actions   acciones de la cabecera junto a la X (un «Marcar leídas»).
   footer    acciones al pie, alineadas a la derecha.
   width     ancho en px (420 por defecto, como el de notificaciones); nunca
             pasa del 92 % de la ventana.
   padded    false deja el cuerpo sin relleno, para listas que dibujan sus
             filas de borde a borde.
   initialFocus  ref del control que recibe el foco al abrir. */
export function Drawer({
  title,
  subtitle,
  onClose,
  actions,
  footer,
  width = 420,
  padded = true,
  initialFocus,
  children,
}) {
  const { leaving, close } = useExitAnimation(onClose);
  const refCapa = useRef(null);
  const refPanel = useRef(null);
  const refCuerpo = useRef(null);
  const refPie = useRef(null);
  const idTitulo = useId();

  useModalLayer({ refCapa, refPanel, onEscape: close, initialFocus, destinos: [refCuerpo, refPie] });

  return createPortal(
    <div ref={refCapa} className="hrl-portal">
      <button
        type="button"
        tabIndex={-1}
        className={`hrl-overlay${leaving ? ' hrl-overlay--saliendo' : ''}`}
        onClick={close}
        aria-label="Cerrar panel"
      />
      <aside
        ref={refPanel}
        tabIndex={-1}
        className={`hrl-drawer${leaving ? ' hrl-drawer--saliendo' : ''}`}
        style={{ width }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
      >
        <div className="hrl-drawer__head">
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 id={idTitulo}>{title}</h2>
            {subtitle && <p className="hrl-drawer__subtitle">{subtitle}</p>}
          </div>
          {actions}
          <button type="button" className="hrl-iconbtn" onClick={close} aria-label="Cerrar">
            <Icon name="sh-close" size={18} />
          </button>
        </div>
        <div ref={refCuerpo} className={`hrl-drawer__body${padded ? ' hrl-drawer__body--relleno' : ''}`}>
          {children}
        </div>
        {footer && (
          <div ref={refPie} className="hrl-drawer__foot hrl-drawer__foot--acciones">
            {footer}
          </div>
        )}
      </aside>
    </div>,
    document.body,
  );
}
