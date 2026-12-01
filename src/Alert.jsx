import { Icon } from './icons.jsx';

/* Aviso en línea. No confundir con Toast (efímero) ni con Dialog (bloquea):
   Alert explica una condición persistente dentro de la página.

   `tone`: info | success | warning | error
   El color nunca es la única señal: cada tone trae su icono y su texto.

   Con `action`, el texto conserva un ancho de lectura (2.1.2): si no cabe junto a
   la acción, la acción baja a su propia línea en vez de apretar el texto en una
   columna de una palabra (tarjeta de un tercio de fila en la densidad compacta). */
const TONOS = {
  info: { icono: 'sh-info', clase: 'hrl-aviso-info' },
  success: { icono: 'sh-ok', clase: 'hrl-aviso hrl-aviso--ok' },
  warning: { icono: 'sh-warn', clase: 'hrl-aviso' },
  error: { icono: 'sh-close', clase: 'hrl-error' },
};

export function Alert({ tone = 'info', title, children, action }) {
  const t = TONOS[tone] ?? TONOS.info;

  return (
    <div className={`${t.clase} hrl-alerta`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon name={t.icono} size={18} />
      <div className="hrl-alerta__cuerpo">
        {title && <strong style={{ display: 'block', fontSize: 'var(--text-md)' }}>{title}</strong>}
        {children && (
          <p style={{ margin: title ? '4px 0 0' : 0, fontWeight: 400, lineHeight: 'var(--leading-normal)' }}>
            {children}
          </p>
        )}
      </div>
      {action && <div className="hrl-alerta__accion">{action}</div>}
    </div>
  );
}
