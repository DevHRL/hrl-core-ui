import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useExitAnimation, EXIT_MS } from './useExitAnimation.js';
import { Icon } from './icons.jsx';

/* En document.body por el mismo motivo que los modales: dentro del panel, su
   `position: fixed` se resolvía contra el panel y el aviso aparecía al pie del
   contenido en lugar de al pie de la ventana.

     message   lo que ocurrió («Cambios guardados»)
     onClose   se llama cuando el aviso terminó de salir
     duration  cuánto está en pantalla (3600 ms)
     action    { label, onClick } (2.4.0): una sola acción sobre lo que acaba
               de pasar, como «Deshacer». Al pulsarla se ejecuta y el aviso se
               va. No es para pedir una decisión: eso es un Dialog.

   Desde 2.4.0 el aviso lleva su botón para cerrarlo y se detiene mientras el
   puntero está encima o el foco dentro (WCAG 2.2.1): quien lo está leyendo, o
   va a pulsar su acción, no lo pierde a mitad. Al salir, sigue con el tiempo
   que le quedaba, no vuelve a empezar. Esc lo cierra cuando tiene el foco. */
export function Toast(props) {
  if (!props.message) return null;
  return createPortal(<Aviso {...props} />, document.body);
}

function Aviso({ message, onClose, duration = 3600, action, apilado = false }) {
  const { leaving, close } = useExitAnimation(onClose);
  const [encima, setEncima] = useState(false);
  const [foco, setFoco] = useState(false);
  const pausado = encima || foco;
  const restante = useRef(duration);

  /* Un mensaje nuevo empieza con el tiempo completo. Va antes que el
     temporizador: en el mismo render, React corre los efectos en orden. */
  useEffect(() => {
    restante.current = duration;
  }, [message, duration]);

  /* El aviso se va solo: se descuenta la salida para que el tiempo total en
     pantalla siga siendo el pedido. Al pausar se guarda lo que faltaba. */
  useEffect(() => {
    if (!message || pausado) return undefined;
    const inicio = Date.now();
    const t = setTimeout(close, Math.max(0, restante.current - EXIT_MS));
    return () => {
      clearTimeout(t);
      restante.current = Math.max(0, restante.current - (Date.now() - inicio));
    };
  }, [message, pausado, close]);

  /* Sin mensaje no queda nada que pausar: el siguiente aviso no hereda el
     puntero ni el foco del anterior. */
  useEffect(() => {
    if (message) return;
    setEncima(false);
    setFoco(false);
  }, [message]);

  if (!message) return null;

  return (
    <div
      className={`${apilado ? 'hrl-toast hrl-toast--apilado' : 'hrl-portal hrl-toast'}${leaving ? ' hrl-toast--saliendo' : ''}`}
      role="status"
      onMouseEnter={() => setEncima(true)}
      onMouseLeave={() => setEncima(false)}
      onFocus={() => setFoco(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFoco(false);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') close();
      }}
    >
      <Icon name="sh-ok" size={18} style={{ color: 'var(--toast-icono)', flex: '0 0 auto' }} />
      <span className="hrl-toast__texto">{message}</span>
      {action && (
        <button
          type="button"
          className="hrl-toast__accion"
          onClick={() => {
            action.onClick?.();
            close();
          }}
        >
          {action.label}
        </button>
      )}
      <button type="button" className="hrl-toast__cerrar" onClick={close} aria-label="Cerrar el aviso">
        <Icon name="sh-close" size={16} />
      </button>
    </div>
  );
}

/* Varios avisos a la vez (2.5.0): uno encima de otro, el más nuevo abajo,
   cada uno con su tiempo, su pausa y su cierre. Se ven a lo sumo `max`
   (3): si llegan más, los más viejos se van antes de tiempo. Pensado para
   lo que pasa en serie (guardar, exportar, enviar a tres oficinas); un aviso
   suelto sigue siendo Toast.

     const [avisos, setAvisos] = useState([]);
     <ToastStack toasts={avisos} onDismiss={(id) => setAvisos((a) => a.filter((x) => x.id !== id))} />
     // toasts: [{ id, message, action?, duration? }]

   En el teléfono ocupan el ancho, sobre el borde inferior del sistema. */
export function ToastStack({ toasts = [], onDismiss, max = 3 }) {
  const visibles = toasts.slice(-max);
  if (!visibles.length) return null;
  return createPortal(
    <div className="hrl-portal hrl-toasts" role="region" aria-label="Avisos">
      {visibles.map((t) => (
        <Aviso key={t.id} message={t.message} action={t.action} duration={t.duration} onClose={() => onDismiss?.(t.id)} apilado />
      ))}
    </div>,
    document.body,
  );
}
