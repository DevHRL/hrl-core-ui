import { useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './icons.jsx';
import { useExitAnimation } from './useExitAnimation.js';
import { useModalLayer } from './capas.js';

/* Se monta en document.body. Dentro del panel no serviría: la animación
   `panelIn` de .hrl-content deja un transform rellenando hacia adelante, lo
   que convierte al panel en bloque contenedor y hace que `position: fixed` se
   resuelva contra él en lugar de contra la ventana. */
/* size        md (por defecto, hasta `maxWidth`) · full: ocupa la ventana, con
               cabecera y pie fijos y solo el cuerpo con desplazamiento vertical.
               Para un trabajo que necesita todo el ancho (comparar dos tablas)
               y que se recorre con los botones del pie.
   closeButton false quita la X de la esquina: el diálogo se cierra con un
               botón del pie que dice qué pasa al salir. Esc y el clic fuera
               siguen llamando a `onClose`.
   initialFocus ref del control que recibe el foco al abrir. Sin ella: el
               marcado con `data-autofocus`, el primer control del cuerpo o,
               en una confirmación sin campos, la primera acción del pie
               (por eso «Cancelar» va antes que «Eliminar»).

   Foco (2.2.0, § 3.1): entra al abrir, Tab da la vuelta dentro, el fondo
   queda inerte, Esc cierra solo el diálogo de arriba y al cerrar vuelve a
   quien lo abrió. Un diálogo abierto desde otro es una capa más. */
export function Dialog({ title, subtitle, onClose, maxWidth = 960, size = 'md', closeButton = true, children, footer, initialFocus }) {
  /* El cierre pasa por `close`, que anima la salida antes de desmontar. */
  const { leaving, close } = useExitAnimation(onClose);
  const refCapa = useRef(null);
  const refPanel = useRef(null);
  const refCuerpo = useRef(null);
  const refPie = useRef(null);
  const idTitulo = useId();

  useModalLayer({ refCapa, refPanel, onEscape: close, initialFocus, destinos: [refCuerpo, refPie] });

  return createPortal(
    <div
      ref={refCapa}
      className={`hrl-portal hrl-modal-overlay${size === 'full' ? ' hrl-modal-overlay--full' : ''}${leaving ? ' hrl-modal-overlay--saliendo' : ''}`}
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div
        ref={refPanel}
        tabIndex={-1}
        className={`hrl-modal${size === 'full' ? ' hrl-modal--full' : ''}${closeButton ? '' : ' hrl-modal--sin-cerrar'}`}
        style={size === 'full' ? undefined : { maxWidth }}
        role="dialog"
        aria-modal="true"
        /* El nombre es el título visible: con aria-label se repetía y podía
           quedar distinto del texto en pantalla. */
        aria-labelledby={idTitulo}
      >
        {closeButton && (
          <button type="button" className="hrl-iconbtn hrl-modal__cerrar" onClick={close} aria-label="Cerrar">
            <Icon name="sh-close" size={18} />
          </button>
        )}
        <div className="hrl-modal__head">
          <div style={{ minWidth: 0 }}>
            <h2 id={idTitulo} className="hrl-modal__title">{title}</h2>
            {subtitle && <p className="hrl-modal__subtitle">{subtitle}</p>}
          </div>
        </div>
        <div ref={refCuerpo} className="hrl-modal__body">{children}</div>
        {footer && <div ref={refPie} className="hrl-modal__foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
