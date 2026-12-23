import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './icons.jsx';
import { anchoVisible } from './viewport.js';
import { useExitAnimation } from './useExitAnimation.js';
import { useBackClose } from './useBackClose.js';

/* La capa que se abre desde un control (2.5.0): el calendario de DatePicker,
   la lista de Combobox. En escritorio cuelga del control, debajo si cabe y si
   no encima, acotada a la ventana. En el teléfono es una hoja que sube desde
   abajo, a todo el ancho y con su título: una lista anclada a un campo en una
   pantalla de 360 px queda tapada por el teclado o se sale por un costado.

   No es pública: cada componente decide su contenido, su foco y su rol. Cierra
   con Esc y con un clic o toque fuera (design.md § 3.1). */

const MARGEN = 8;
const HUECO = 6;
const CONSULTA_TELEFONO = '(max-width: 599px), (pointer: coarse) and (max-width: 899px)';

/* ¿Pantalla de teléfono? Se evalúa en el cliente: en el servidor no hay ventana
   y se asume escritorio. */
export function useEsTelefono() {
  const [es, setEs] = useState(() => typeof window !== 'undefined' && Boolean(window.matchMedia?.(CONSULTA_TELEFONO).matches));
  useEffect(() => {
    const mq = window.matchMedia?.(CONSULTA_TELEFONO);
    if (!mq) return undefined;
    const cambiar = () => setEs(mq.matches);
    cambiar();
    mq.addEventListener?.('change', cambiar);
    return () => mq.removeEventListener?.('change', cambiar);
  }, []);
  return es;
}

export function Capa({ ancla, onClose, titulo, role = 'dialog', id, className, anchoMinimo = 'ancla', redibujo, children, ...rest }) {
  const telefono = useEsTelefono();
  const caja = useRef(null);
  const [lugar, setLugar] = useState(null);
  const { leaving, close } = useExitAnimation(onClose);
  useBackClose(true, close);
  const cerrar = useRef(close);
  cerrar.current = close;

  useLayoutEffect(() => {
    if (telefono) return;
    const el = caja.current;
    const a = ancla?.current?.getBoundingClientRect();
    if (!el || !a) return;
    const alto = el.offsetHeight;
    const ancho = Math.max(el.offsetWidth, anchoMinimo === 'ancla' ? a.width : 0);
    const abajo = window.innerHeight - a.bottom - HUECO - MARGEN;
    const arriba = a.top - HUECO - MARGEN;
    const haciaAbajo = alto <= abajo || abajo >= arriba;
    setLugar({
      top: haciaAbajo ? a.bottom + HUECO : Math.max(MARGEN, a.top - HUECO - alto),
      left: Math.min(Math.max(a.left, MARGEN), Math.max(anchoVisible() - ancho - MARGEN, MARGEN)),
      minWidth: anchoMinimo === 'ancla' ? a.width : undefined,
      maxHeight: Math.max(haciaAbajo ? abajo : arriba, 160),
    });
  }, [telefono, ancla, anchoMinimo, redibujo]); // redibujo: el contenido cambió de tamaño

  useEffect(() => {
    const tecla = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        cerrar.current();
      }
    };
    const fuera = (e) => {
      if (caja.current?.contains(e.target) || ancla?.current?.contains(e.target)) return;
      cerrar.current();
    };
    window.addEventListener('keydown', tecla, true);
    window.addEventListener('pointerdown', fuera);
    return () => {
      window.removeEventListener('keydown', tecla, true);
      window.removeEventListener('pointerdown', fuera);
    };
  }, [ancla]);

  if (telefono) {
    return createPortal(
      <div className={`hrl-portal hrl-hoja-velo${leaving ? ' hrl-hoja-velo--saliendo' : ''}`}>
        <div ref={caja} id={id} role={role} aria-modal={role === 'dialog' ? 'true' : undefined} aria-label={titulo} className={['hrl-hoja', leaving && 'hrl-hoja--saliendo', className].filter(Boolean).join(' ')} {...rest}>
          <div className="hrl-hoja__cabecera">
            <strong className="hrl-hoja__titulo">{titulo}</strong>
            <button type="button" className="hrl-iconbtn" onClick={close} aria-label="Cerrar">
              <Icon name="sh-close" size={18} />
            </button>
          </div>
          <div className="hrl-hoja__cuerpo">{children}</div>
        </div>
      </div>,
      document.body,
    );
  }

  return createPortal(
    <div
      ref={caja}
      id={id}
      role={role}
      aria-label={titulo}
      className={['hrl-portal hrl-capa', leaving && 'hrl-capa--saliendo', className].filter(Boolean).join(' ')}
      style={lugar ? { top: lugar.top, left: lugar.left, minWidth: lugar.minWidth, maxHeight: lugar.maxHeight } : { top: 0, left: 0, visibility: 'hidden' }}
      {...rest}
    >
      {children}
    </div>,
    document.body,
  );
}
