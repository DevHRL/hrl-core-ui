import { Icon } from './icons.jsx';

/* Paso a paso de un formulario largo.

   Cada paso dice su estado con icono y con texto, nunca solo con color. En un
   reporte de treinta días, «faltan cuatro días» tiene que poder leerse sin
   interpretar un tono de verde.

   Los pasos son navegables en cualquier orden a propósito: quien llena un
   reporte mensual no va de principio a fin de una sentada, vuelve a completar
   lo que le faltaba. Bloquear el paso 3 hasta terminar el 2 obligaría a
   inventar datos para poder avanzar.

     steps: { key, title, note, status, disabled? }[]
     status: 'empty' | 'partial' | 'ok' | 'error' | 'review'
     summary: true dibuja encima «Paso 3 de 6 · 2 completos»; un nodo, lo que
              se pase en su lugar

   2.2.0, aditivo: `disabled` por paso, para el trámite que sí tiene orden (no
   se puede enviar a revisión un protocolo sin datos), y el estado `review`
   («por revisar», con el ojo). Sin `disabled`, todos siguen navegables. */

const ESTADOS = {
  empty: { icono: 'sh-none', color: 'var(--subtle-foreground)' },
  partial: { icono: 'sh-clock', color: 'var(--warning-fg)' },
  ok: { icono: 'sh-ok', color: 'var(--success-text)' },
  error: { icono: 'sh-crit', color: 'var(--destructive-text)' },
  review: { icono: 'sh-eye', color: 'var(--info-text)' },
};

export function Steps({ steps = [], active, onChange, label = 'Pasos del formulario', summary }) {
  const lista = (
    <div className="hrl-pasos" role="tablist" aria-label={label}>
      {steps.map((paso, i) => {
        const marca = ESTADOS[paso.status] ?? ESTADOS.empty;
        const seleccionado = paso.key === active;

        return (
          <button
            key={paso.key}
            type="button"
            role="tab"
            aria-selected={seleccionado}
            aria-disabled={paso.disabled || undefined}
            disabled={paso.disabled}
            className={`hrl-paso${seleccionado ? ' hrl-paso--on' : ''}`}
            onClick={() => onChange?.(paso.key)}
          >
            <span className="hrl-paso__num" aria-hidden="true">
              {i + 1}
            </span>
            <span className="hrl-paso__texto">
              <span className="hrl-paso__titulo">{paso.title}</span>
              <span className="hrl-paso__nota" style={{ color: marca.color }}>
                <Icon name={marca.icono} size={14} />
                {paso.note}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );

  if (!summary) return lista;

  const indice = steps.findIndex((p) => p.key === active);
  const completos = steps.filter((p) => p.status === 'ok').length;
  const resumen =
    summary === true
      ? `Paso ${indice + 1} de ${steps.length} · ${completos} ${completos === 1 ? 'completo' : 'completos'}`
      : summary;
  return (
    <div className="hrl-pasos-marco">
      <p className="hrl-pasos__resumen" aria-live="polite">{resumen}</p>
      {lista}
    </div>
  );
}
