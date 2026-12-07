import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './icons.jsx';
import { useExitAnimation } from './useExitAnimation.js';
import { useModalLayer } from './capas.js';

/* Paleta de comandos: buscar y saltar a cualquier sitio del sistema con el
   teclado (Ctrl K o ⌘ K). Es la de OADI pasada al kit: un buscador arriba,
   los resultados por grupos (Acciones, Secciones, Protocolos…) y una línea de
   ayuda al pie.

   El kit no sabe qué se busca ni adónde lleva cada resultado: la aplicación
   arma la lista y dice qué hacer al elegir. Así sirve igual para un menú de
   secciones fijo que para resultados que llegan del servidor.

     <CommandPalette
       open={abierta}
       onClose={() => setAbierta(false)}
       items={[
         { id: 'nuevo', group: 'Acciones', label: 'Registrar protocolo', icon: 'sh-plus', onSelect: () => ir('/protocolos/nuevo') },
         { id: 'inicio', group: 'Secciones', label: 'Inicio', icon: 'sh-home', keywords: ['portada'], onSelect: () => ir('/') },
       ]}
     />

     items        { id, group?, label, hint?, icon?, keywords?, mono?, onSelect }[]
                  en el orden en que se muestran; los grupos salen en el orden
                  en que aparecen. `mono` pone la etiqueta en cifras tabulares
                  (un número de expediente)
     filter       true (por defecto): la paleta filtra sin tildes ni
                  mayúsculas por etiqueta, pista y palabras clave. false: la
                  aplicación ya los filtró (búsqueda en servidor con `onQueryChange`)
     onQueryChange (texto) => void, para buscar fuera
     loading      se está buscando (anuncia «Buscando…»)
     maxPerGroup  con un texto escrito, cuántos resultados por grupo como mucho
     placeholder, label, emptyText (texto) => nodo, help

   Es una capa modal (§ 3.1): foco en el buscador, Tab no sale, Esc cierra y
   el foco vuelve a quien la abrió. El buscador es un combobox que recorre la
   lista con ↑ y ↓ sin dejar de escribir; Intro abre el resultado activo. */

export const COMMAND_SHORTCUT =
  typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform ?? '') ? '⌘ K' : 'Ctrl K';

function normalizar(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

/* Abre la paleta con Ctrl K / ⌘ K desde cualquier parte de la aplicación.
   Se monta una vez, junto a la paleta. */
export function useCommandShortcut(onOpen, { key = 'k', enabled = true } = {}) {
  useEffect(() => {
    if (!enabled) return undefined;
    const alTeclear = (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === key) {
        e.preventDefault();
        onOpen?.();
      }
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [onOpen, key, enabled]);
}

export function CommandPalette({ open, ...props }) {
  /* Se desmonta al cerrar: cada apertura empieza con el buscador vacío. */
  if (!open) return null;
  return <Paleta {...props} />;
}

function Paleta({
  onClose,
  items = [],
  filter = true,
  onQueryChange,
  loading = false,
  maxPerGroup,
  placeholder = 'Buscar una sección, un registro o una acción',
  label = 'Buscar en el sistema',
  emptyText = (texto) => `Sin resultados para «${texto}».`,
  help = 'Usa las flechas para moverte, Intro para abrir y Escape para cerrar.',
  shortcut = COMMAND_SHORTCUT,
}) {
  const { leaving, close } = useExitAnimation(onClose);
  const [texto, setTexto] = useState('');
  const [activo, setActivo] = useState(0);
  const refCapa = useRef(null);
  const refPanel = useRef(null);
  const refBuscador = useRef(null);
  const refLista = useRef(null);
  const id = useId();

  useModalLayer({ refCapa, refPanel, onEscape: close, initialFocus: refBuscador });

  const buscado = normalizar(texto);
  const visibles = useMemo(() => {
    let lista = items;
    if (filter && buscado) {
      lista = items.filter(
        (it) =>
          normalizar(it.label).includes(buscado) ||
          normalizar(it.hint).includes(buscado) ||
          it.keywords?.some((k) => normalizar(k).includes(buscado)),
      );
    }
    if (maxPerGroup && buscado) {
      const cuenta = {};
      lista = lista.filter((it) => {
        const g = it.group ?? '';
        cuenta[g] = (cuenta[g] ?? 0) + 1;
        return cuenta[g] <= maxPerGroup;
      });
    }
    return lista;
  }, [items, filter, buscado, maxPerGroup]);

  /* Grupos en el orden en que llegan, con el índice plano de cada resultado
     para recorrerlos con las flechas sin saltar encabezados. */
  const grupos = visibles.reduce((acc, it, indice) => {
    const ultimo = acc[acc.length - 1];
    const titulo = it.group ?? '';
    if (ultimo && ultimo.titulo === titulo) ultimo.entradas.push({ it, indice });
    else acc.push({ titulo, entradas: [{ it, indice }] });
    return acc;
  }, []);

  const total = visibles.length;
  const activoReal = total ? Math.min(activo, total - 1) : -1;
  const idOpcion = (i) => `${id}-op-${i}`;

  useEffect(() => {
    refLista.current?.querySelector('[data-activa="true"]')?.scrollIntoView?.({ block: 'nearest' });
  }, [activoReal]);

  const elegir = (it) => {
    if (!it) return;
    close();
    it.onSelect?.();
  };

  const alTeclear = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (total) setActivo((activoReal + 1) % total);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (total) setActivo((activoReal - 1 + total) % total);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      elegir(visibles[activoReal]);
    }
  };

  return createPortal(
    <div
      ref={refCapa}
      className={`hrl-portal hrl-modal-overlay hrl-paleta-overlay${leaving ? ' hrl-modal-overlay--saliendo' : ''}`}
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div ref={refPanel} tabIndex={-1} className="hrl-modal hrl-paleta" role="dialog" aria-modal="true" aria-label={label}>
        <div className="hrl-paleta__buscar">
          <Icon name="sh-search" size={18} style={{ color: 'var(--subtle-foreground)', flex: '0 0 auto' }} />
          <input
            ref={refBuscador}
            className="hrl-paleta__input"
            role="combobox"
            aria-expanded="true"
            aria-controls={`${id}-lista`}
            aria-autocomplete="list"
            aria-activedescendant={activoReal >= 0 ? idOpcion(activoReal) : undefined}
            aria-label={label}
            aria-describedby={`${id}-ayuda`}
            placeholder={placeholder}
            autoComplete="off"
            spellCheck={false}
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value);
              setActivo(0);
              onQueryChange?.(e.target.value);
            }}
            onKeyDown={alTeclear}
          />
          {loading && <span className="hrl-cargando__aro hrl-paleta__aro" aria-hidden="true" />}
          {shortcut && <kbd className="hrl-paleta__atajo" aria-hidden="true">{shortcut}</kbd>}
        </div>

        <div ref={refLista} id={`${id}-lista`} role="listbox" aria-label="Resultados" aria-busy={loading || undefined} className="hrl-paleta__lista">
          {grupos.map((g, gi) => (
            <div key={`${g.titulo}-${gi}`} role="group" aria-labelledby={g.titulo ? `${id}-g${gi}` : undefined} className="hrl-paleta__grupo">
              {g.titulo && (
                <div id={`${id}-g${gi}`} className="hrl-paleta__titulo" role="presentation">
                  {g.titulo}
                </div>
              )}
              {g.entradas.map(({ it, indice }) => (
                <div
                  key={it.id}
                  id={idOpcion(indice)}
                  role="option"
                  aria-selected={indice === activoReal}
                  data-activa={indice === activoReal}
                  className={`hrl-paleta__item${indice === activoReal ? ' hrl-paleta__item--activo' : ''}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseMove={() => indice !== activoReal && setActivo(indice)}
                  onClick={() => elegir(it)}
                >
                  {it.icon && (
                    <span className="hrl-paleta__icono" aria-hidden="true">
                      <Icon name={it.icon} size={16} />
                    </span>
                  )}
                  <span className="hrl-paleta__texto">
                    <span className={`hrl-paleta__etiqueta${it.mono ? ' hrl-paleta__etiqueta--mono' : ''}`}>{it.label}</span>
                    {it.hint && <span className="hrl-paleta__pista">{it.hint}</span>}
                  </span>
                  <span className="hrl-paleta__intro" aria-hidden="true">↵</span>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="hrl-paleta__estado" aria-live="polite">
          {loading ? <p>Buscando…</p> : total === 0 ? <p>{emptyText(texto.trim())}</p> : null}
        </div>
        <p id={`${id}-ayuda`} className="hrl-paleta__ayuda">{help}</p>
      </div>
    </div>,
    document.body,
  );
}
