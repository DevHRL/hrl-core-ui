import { Fragment, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './icons.jsx';
import { Tooltip } from './Tooltip.jsx';
import { Button } from './Button.jsx';
import { devolverFoco } from './focus.js';
import { normalizar, useAnchoredPanel, useCloseOutside } from './flotante.js';

/* Selección con búsqueda: lo que `Input kind="select"` no alcanza cuando la
   lista pasa de unas veinte opciones (instituciones, personas, líneas de
   investigación) o cuando las opciones vienen del servidor.

   Patrón «combobox en ventana emergente»: el campo es un botón con el valor
   elegido; al abrirlo, el foco va a un buscador (role="combobox") que recorre
   la lista (role="listbox") con las flechas, sin dejar el buscador
   (aria-activedescendant). La lista se monta en document.body y se coloca
   como un menú (§ 3.1): debajo si cabe, si no encima.

   options   { value, label, description?, disabled? }[] o cadenas.
   groups    alternativa con encabezados: { label, options }[] (como Input).
   onSearch  si está, la lista no se filtra aquí: quien la usa consulta al
             servidor con el texto y vuelve a pasar `options` (con `loading`).
   onCreate  muestra al final «Crear "texto"» (o `createLabel`) cuando el
             texto no coincide exactamente con ninguna opción. */

function aOpcion(o) {
  return typeof o === 'string' ? { value: o, label: o } : o;
}

/* Lista plana con su grupo, para recorrerla con las flechas sin saltar
   encabezados. */
function aplanar(options, groups) {
  if (groups?.length) {
    return groups.flatMap((g) => (g.options ?? []).map((o) => ({ ...aOpcion(o), grupo: g.label })));
  }
  return options.map(aOpcion);
}

/* Lo común a Combobox y MultiCombobox: la etiqueta, el error, la pista y la
   asociación ARIA, con la misma presentación que `Input`. */
function Campo({ base, label, required, info, labelHidden, error, hint, children, after }) {
  const etiqueta = (
    <>
      {label}
      {required && <span className="hrl-field__req">*</span>}
      {info && <Icon name="sh-info" size={14} style={{ color: 'var(--subtle-foreground)', flex: '0 0 auto' }} />}
    </>
  );
  return (
    <div className={`hrl-field${error ? ' hrl-field--error' : ''}`}>
      {info ? (
        <Tooltip title={label} body={info} as="span">
          <span id={`${base}-etiqueta`} className="hrl-field__label" style={{ cursor: 'help' }}>{etiqueta}</span>
        </Tooltip>
      ) : (
        <span id={`${base}-etiqueta`} className={labelHidden ? 'hrl-oculto-visual' : 'hrl-field__label'}>{etiqueta}</span>
      )}
      {children}
      {after}
      {error && (
        <span className="hrl-field__error" id={`${base}-error`}>
          <Icon name="sh-crit" size={15} />
          {error}
        </span>
      )}
      {hint && <span className="hrl-field__hint" id={`${base}-pista`}>{hint}</span>}
    </div>
  );
}

/* El motor de las dos variantes: abrir, filtrar, recorrer y elegir. */
function useLista({ options, groups, onSearch, onCreate, multiple, alElegir }) {
  const [abierto, setAbierto] = useState(false);
  const [texto, setTexto] = useState('');
  const [activo, setActivo] = useState(0);
  const refDisparador = useRef(null);
  const refPanel = useRef(null);
  const refBuscador = useRef(null);

  const todas = useMemo(() => aplanar(options, groups), [options, groups]);
  const visibles = useMemo(() => {
    if (onSearch || !texto) return todas;
    const buscado = normalizar(texto);
    return todas.filter((o) => normalizar(o.label).includes(buscado) || normalizar(o.description).includes(buscado));
  }, [todas, texto, onSearch]);

  const exacta = texto && todas.some((o) => normalizar(o.label) === normalizar(texto));
  const crear = Boolean(onCreate && texto.trim() && !exacta);
  const total = visibles.length + (crear ? 1 : 0);

  const cerrar = useCallback((conFoco = true) => {
    setAbierto(false);
    setTexto('');
    onSearch?.('');
    if (conFoco) devolverFoco(refDisparador.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const abrir = () => {
    setActivo(0);
    setAbierto(true);
  };

  const colocacion = useAnchoredPanel(abierto, refDisparador, refPanel);
  const colocada = Boolean(colocacion);

  /* El buscador recibe el foco con la lista ya colocada: mientras se mide va
     oculta, y un elemento oculto no admite foco. */
  useEffect(() => {
    if (abierto && colocada) refBuscador.current?.focus({ preventScroll: true });
  }, [abierto, colocada]);

  /* La opción activa se mantiene a la vista al recorrer con el teclado. */
  useEffect(() => {
    if (!abierto) return;
    refPanel.current?.querySelector('[data-activa="true"]')?.scrollIntoView?.({ block: 'nearest' });
  }, [abierto, activo]);

  const elegir = (i) => {
    if (i >= visibles.length) {
      onCreate?.(texto.trim());
      if (multiple) setTexto('');
      else cerrar();
      return;
    }
    const o = visibles[i];
    if (!o || o.disabled) return;
    alElegir(o);
    if (!multiple) cerrar();
  };

  /* En captura: dentro de un Dialog, el Esc cierra la lista y no el diálogo;
     el Tab cierra la lista y deja el foco en el campo. */
  useEffect(() => {
    if (!abierto) return undefined;
    const alTeclear = (e) => {
      const panel = refPanel.current;
      if (!panel?.contains(document.activeElement)) return;
      if (e.key !== 'Escape' && e.key !== 'Tab') return;
      e.preventDefault();
      e.stopPropagation();
      /* Tab recorre lo enfocable de la lista (el buscador y «Listo») y al
         salir de un extremo la cierra. */
      if (e.key === 'Tab') {
        const enfocables = [...panel.querySelectorAll('input, button:not([disabled])')];
        const siguiente = enfocables.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1);
        if (siguiente >= 0 && siguiente < enfocables.length) {
          enfocables[siguiente].focus();
          return;
        }
      }
      cerrar();
    };
    window.addEventListener('keydown', alTeclear, true);
    return () => window.removeEventListener('keydown', alTeclear, true);
  }, [abierto, cerrar]);

  const alTeclearBuscador = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActivo((v) => (total ? (v + 1) % total : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActivo((v) => (total ? (v - 1 + total) % total : 0));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActivo(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActivo(Math.max(0, total - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (total) elegir(activo);
    }
  };

  useCloseOutside(abierto, [refDisparador, refPanel], cerrar);

  return {
    abierto, abrir, cerrar, texto, setTexto, activo, setActivo, visibles, crear, total, elegir,
    refDisparador, refPanel, refBuscador, colocacion, alTeclearBuscador,
  };
}

function Panel({ lista, id, label, searchPlaceholder, emptyText, loading, createLabel, onSearch, esElegida, multiple, pie }) {
  const { texto, setTexto, activo, setActivo, visibles, crear, elegir, refPanel, refBuscador, colocacion, alTeclearBuscador } = lista;
  const idLista = `${id}-lista`;
  const idOpcion = (i) => `${id}-op-${i}`;
  let grupoAnterior;

  return createPortal(
    <div
      ref={refPanel}
      className={`hrl-portal hrl-menu hrl-combo__panel${colocacion?.haciaAbajo === false ? ' hrl-menu--arriba' : ''}`}
      style={{
        top: colocacion?.top,
        bottom: colocacion?.bottom,
        left: colocacion?.left ?? 0,
        width: colocacion?.width,
        maxHeight: colocacion?.maxHeight,
        visibility: colocacion ? undefined : 'hidden',
      }}
    >
      <span className="hrl-field__wrap hrl-combo__buscar">
        <Icon name="sh-search" size={16} style={{ color: 'var(--subtle-foreground)', flex: '0 0 auto' }} />
        <input
          ref={refBuscador}
          className="hrl-field__input"
          role="combobox"
          aria-expanded="true"
          aria-controls={idLista}
          aria-autocomplete="list"
          aria-activedescendant={lista.total ? idOpcion(activo) : undefined}
          aria-label={`Buscar en ${label}`}
          placeholder={searchPlaceholder}
          value={texto}
          autoComplete="off"
          onChange={(e) => {
            setTexto(e.target.value);
            setActivo(0);
            onSearch?.(e.target.value);
          }}
          onKeyDown={alTeclearBuscador}
        />
        {loading && <span className="hrl-cargando__aro hrl-combo__aro" aria-hidden="true" />}
      </span>

      <ul id={idLista} role="listbox" aria-label={label} aria-multiselectable={multiple || undefined} className="hrl-combo__lista">
        {visibles.map((o, i) => {
          const encabezado = o.grupo && o.grupo !== grupoAnterior ? o.grupo : null;
          grupoAnterior = o.grupo;
          const elegida = esElegida(o.value);
          return (
            <Fragment key={String(o.value)}>
            {encabezado && (
              <li role="presentation" className="hrl-combo__grupo">
                {encabezado}
              </li>
            )}
            <li
              id={idOpcion(i)}
              role="option"
              aria-selected={elegida}
              aria-disabled={o.disabled || undefined}
              data-activa={i === activo}
              className={`hrl-combo__opcion${i === activo ? ' hrl-combo__opcion--activa' : ''}`}
              onMouseDown={(e) => e.preventDefault()}
              onMouseMove={() => i !== activo && setActivo(i)}
              onClick={() => elegir(i)}
            >
              {multiple && (
                <span className={`hrl-combo__casilla${elegida ? ' hrl-combo__casilla--on' : ''}`} aria-hidden="true">
                  {elegida && <Icon name="sh-check" size={12} />}
                </span>
              )}
              <span className="hrl-combo__texto">
                <span>{o.label}</span>
                {o.description && <span className="hrl-combo__desc">{o.description}</span>}
              </span>
              {!multiple && elegida && <Icon name="sh-check" size={16} style={{ color: 'var(--primary)', flex: '0 0 auto' }} />}
            </li>
            </Fragment>
          );
        })}
        {crear && (
          <li
            id={idOpcion(visibles.length)}
            role="option"
            aria-selected="false"
            data-activa={activo === visibles.length}
            className={`hrl-combo__opcion hrl-combo__crear${activo === visibles.length ? ' hrl-combo__opcion--activa' : ''}`}
            onMouseDown={(e) => e.preventDefault()}
            onMouseMove={() => setActivo(visibles.length)}
            onClick={() => elegir(visibles.length)}
          >
            <Icon name="sh-plus" size={16} />
            <span className="hrl-combo__texto">
              <span>{createLabel ? `${createLabel}: «${texto.trim()}»` : `Crear «${texto.trim()}»`}</span>
            </span>
          </li>
        )}
      </ul>

      {!visibles.length && !crear && (
        <p className="hrl-combo__vacio" role="status">{loading ? 'Buscando…' : emptyText}</p>
      )}
      {pie}
    </div>,
    document.body,
  );
}

export function Combobox({
  label = 'Campo',
  options = [],
  groups,
  value = null,
  onChange,
  placeholder = 'Seleccionar…',
  searchPlaceholder = 'Buscar…',
  emptyText = 'Ninguna opción coincide.',
  onSearch,
  loading = false,
  onCreate,
  createLabel,
  clearable = false,
  required = false,
  disabled = false,
  error,
  hint,
  info,
  labelHidden = false,
  /* Etiqueta del valor elegido cuando las opciones vienen del servidor y el
     elegido no está en la página actual de resultados. */
  valueLabel,
}) {
  const base = useId();
  const todas = useMemo(() => aplanar(options, groups), [options, groups]);
  const elegida = todas.find((o) => o.value === value);
  const texto = elegida?.label ?? (value != null ? valueLabel ?? String(value) : '');

  const lista = useLista({
    options, groups, onSearch, onCreate, multiple: false,
    alElegir: (o) => onChange?.(o.value, o),
  });

  const describe = [error && `${base}-error`, hint && `${base}-pista`].filter(Boolean).join(' ') || undefined;

  return (
    <Campo base={base} label={label} required={required} info={info} labelHidden={labelHidden} error={error} hint={hint}>
      <span className="hrl-field__wrap hrl-combo">
        <button
          ref={lista.refDisparador}
          type="button"
          className={`hrl-field__input hrl-combo__valor${texto ? '' : ' hrl-combo__valor--vacio'}`}
          aria-haspopup="listbox"
          aria-expanded={lista.abierto}
          aria-labelledby={`${base}-etiqueta ${base}-valor`}
          aria-invalid={error ? true : undefined}
          aria-describedby={describe}
          aria-required={required || undefined}
          disabled={disabled}
          onClick={() => (lista.abierto ? lista.cerrar() : lista.abrir())}
          onKeyDown={(e) => {
            if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !lista.abierto) {
              e.preventDefault();
              lista.abrir();
            }
          }}
        >
          <span id={`${base}-valor`}>{texto || placeholder}</span>
        </button>
        {clearable && value != null && !disabled && (
          <button type="button" className="hrl-field__ver" aria-label={`Quitar ${texto}`} onClick={() => onChange?.(null, null)}>
            <Icon name="sh-close" size={14} />
          </button>
        )}
        <Icon name="sh-chevron-down" size={16} style={{ color: 'var(--subtle-foreground)', flex: '0 0 auto', pointerEvents: 'none' }} />
      </span>
      {lista.abierto && (
        <Panel
          lista={lista}
          id={base}
          label={label}
          searchPlaceholder={searchPlaceholder}
          emptyText={emptyText}
          loading={loading}
          createLabel={createLabel}
          onSearch={onSearch}
          esElegida={(v) => v === value}
        />
      )}
    </Campo>
  );
}

/* Varias opciones con búsqueda. Los elegidos se ven como fichas bajo el campo
   y cada una se quita con su ×; en la lista quedan marcados. La lista no se
   cierra al elegir: se cierra con «Listo», Esc o clic fuera. */
export function MultiCombobox({
  label = 'Campo',
  options = [],
  groups,
  value = [],
  onChange,
  placeholder = 'Seleccionar…',
  searchPlaceholder = 'Buscar…',
  emptyText = 'Ninguna opción coincide.',
  onSearch,
  loading = false,
  onCreate,
  createLabel,
  max,
  doneLabel = 'Listo',
  required = false,
  disabled = false,
  error,
  hint,
  info,
  labelHidden = false,
  /* (value) => etiqueta, para los elegidos que no están en `options` (búsqueda
     en servidor). */
  valueLabel,
}) {
  const base = useId();
  const todas = useMemo(() => aplanar(options, groups), [options, groups]);
  const etiquetaDe = (v) => todas.find((o) => o.value === v)?.label ?? valueLabel?.(v) ?? String(v);
  const lleno = max != null && value.length >= max;

  const lista = useLista({
    options, groups, onSearch, onCreate, multiple: true,
    alElegir: (o) => {
      if (value.includes(o.value)) onChange?.(value.filter((v) => v !== o.value));
      else if (!lleno) onChange?.([...value, o.value]);
    },
  });

  const describe = [error && `${base}-error`, hint && `${base}-pista`].filter(Boolean).join(' ') || undefined;
  const resumen = value.length === 0 ? placeholder : value.length === 1 ? etiquetaDe(value[0]) : `${value.length} seleccionados`;

  const fichas = value.length > 0 && (
    <ul className="hrl-combo__fichas" aria-label={`${label}: seleccionados`}>
      {value.map((v) => (
        <li key={String(v)} className="hrl-combo__ficha">
          <span>{etiquetaDe(v)}</span>
          {!disabled && (
            <button type="button" aria-label={`Quitar ${etiquetaDe(v)}`} onClick={() => onChange?.(value.filter((x) => x !== v))}>
              <Icon name="sh-close" size={12} />
            </button>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <Campo base={base} label={label} required={required} info={info} labelHidden={labelHidden} error={error} hint={hint} after={fichas}>
      <span className="hrl-field__wrap hrl-combo">
        <button
          ref={lista.refDisparador}
          type="button"
          className={`hrl-field__input hrl-combo__valor${value.length ? '' : ' hrl-combo__valor--vacio'}`}
          aria-haspopup="listbox"
          aria-expanded={lista.abierto}
          aria-labelledby={`${base}-etiqueta ${base}-valor`}
          aria-invalid={error ? true : undefined}
          aria-describedby={describe}
          aria-required={required || undefined}
          disabled={disabled}
          onClick={() => (lista.abierto ? lista.cerrar() : lista.abrir())}
          onKeyDown={(e) => {
            if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !lista.abierto) {
              e.preventDefault();
              lista.abrir();
            }
          }}
        >
          <span id={`${base}-valor`}>{resumen}</span>
        </button>
        <Icon name="sh-chevron-down" size={16} style={{ color: 'var(--subtle-foreground)', flex: '0 0 auto', pointerEvents: 'none' }} />
      </span>
      {lista.abierto && (
        <Panel
          lista={lista}
          id={base}
          label={label}
          multiple
          searchPlaceholder={searchPlaceholder}
          emptyText={emptyText}
          loading={loading}
          createLabel={createLabel}
          onSearch={onSearch}
          esElegida={(v) => value.includes(v)}
          pie={
            <div className="hrl-combo__pie">
              <span className="hrl-combo__cuenta" aria-live="polite">
                {max != null ? `${value.length} de ${max}` : `${value.length} seleccionados`}
              </span>
              <Button size="sm" onClick={() => lista.cerrar()}>
                {doneLabel}
              </Button>
            </div>
          }
        />
      )}
    </Campo>
  );
}
