import { useId } from 'react';
import { variants } from './variants.js';
import { Icon } from './icons.jsx';
import { Tooltip } from './Tooltip.jsx';
import { aliasObsoleto, PROP_ALIASES } from './deprecated.js';

/* Botón del sistema. Único punto de entrada: en la aplicación no se escribe
   <button> a mano (ver design.md).

   - `tone`   cta | blue | ghost | danger | plain | link
              `link` es la acción que se lee como enlace dentro de un texto o de
              una celda (abrir un registro): sin él, cada aplicación escribía su
              propio <button> con aspecto de enlace.
   - `size` md (40px, objetivo táctil mínimo) | sm
   - `icon`  nombre del registro de iconos, a la izquierda del texto
   - `loading` bloquea el botón y sustituye el texto por el de `loadingText`
   - `blockedReason` (2.4.0) el botón no se puede pulsar y dice por qué. A
              diferencia de `disabled`, sigue en el orden de tabulación
              (`aria-disabled`): quien navega con el teclado llega a él, el
              lector de pantalla lee el motivo y, con el puntero o el foco,
              sale en una burbuja. Un botón deshabilitado sin motivo deja a la
              persona adivinando qué le falta. */
const clase = variants(
  'hrl-btn',
  {
    tone: {
      cta: 'hrl-btn--cta',
      blue: 'hrl-btn--blue',
      ghost: 'hrl-btn--ghost',
      danger: 'hrl-btn--peligro',
      plain: '',
      link: 'hrl-btn--enlace',
    },
    size: { md: '', sm: 'hrl-btn--mini' },
  },
  { tone: 'cta', size: 'md' },
);

export function Button({
  tone = 'cta',
  size = 'md',
  icon,
  loading = false,
  loadingText = 'Procesando…',
  disabled,
  className,
  children,
  type = 'button',
  blockedReason,
  onClick,
  'aria-describedby': describedBy,
  ...rest
}) {
  const idMotivo = useId();
  /* `disabled` y `loading` mandan: un botón que ya no existe para el teclado
     no necesita decir por qué. */
  const bloqueado = Boolean(blockedReason) && !disabled && !loading;

  const boton = (
    <button
      type={type}
      className={clase({ tone, size, className: [className, bloqueado && 'hrl-btn--bloqueado'].filter(Boolean).join(' ') || undefined })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      aria-disabled={bloqueado || undefined}
      aria-describedby={[describedBy, bloqueado && idMotivo].filter(Boolean).join(' ') || undefined}
      /* Bloqueado no ejecuta nada, ni siquiera el envío de un formulario. */
      onClick={bloqueado ? (e) => e.preventDefault() : onClick}
      {...rest}
    >
      {icon && <Icon name={icon} size={size === 'sm' ? 15 : 16} />}
      {loading ? loadingText : children}
    </button>
  );

  if (!bloqueado) return boton;
  /* El motivo existe dos veces: en la burbuja, para quien mira, y en un texto
     oculto, para el lector de pantalla, que lo anuncia al llegar al botón sin
     esperar a que la burbuja se abra. */
  return (
    <Tooltip body={blockedReason} focusable={false}>
      {boton}
      <span id={idMotivo} className="hrl-oculto-visual">{blockedReason}</span>
    </Tooltip>
  );
}

/* Botón de solo icono. Obliga a `aria-label` porque no tiene texto. */
/* `tone` de IconButton: plain (por defecto) | action. Los nombres en español
   anteriores se siguen aceptando (ver deprecated.js). */
const TONE_ALIASES = PROP_ALIASES.IconButton.tone;

export function IconButton({ icon, 'aria-label': label, tone: tonoPedido = 'plain', className, ...rest }) {
  const tone = aliasObsoleto(TONE_ALIASES, tonoPedido, 'IconButton');
  if (!label && import.meta.env?.DEV) {
    console.warn('IconButton sin aria-label: un botón sin texto necesita nombre accesible.');
  }
  return (
    <button
      type="button"
      className={`hrl-iconbtn${tone === 'action' ? ' hrl-accion' : ''}${className ? ` ${className}` : ''}`}
      aria-label={label}
      {...rest}
    >
      <Icon name={icon} size={18} />
    </button>
  );
}
