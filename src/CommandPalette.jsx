import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './icons.jsx';
import { useExitAnimation } from './useExitAnimation.js';
import { useBackClose } from './useBackClose.js';
import { devolverFoco } from './focus.js';

/* Búsqueda global (2.5.0): se abre con Ctrl+K (⌘K en Mac) o con la lupa de
   la barra, y lleva a cualquier pantalla o acción escribiendo parte de su
   nombre. Para quien ya sabe adónde va, es más rápido que recorrer el menú;
   para quien no, la lista agrupada también enseña qué hay.

     <CommandPalette open={abierta} onClose={cerrar} items={[
       { id: 'reporte', label: 'Reporte del mes', group: 'Ir a', icon: 'sh-doc', onSelect: () => irA('reporte') },
       { id: 'oscuro', label: 'Cambiar al modo oscuro', group: 'Acciones', keywords: 'tema noche', onSelect: … },
     ]} />

     items      [{ id, label, group?, icon?, hint?, keywords?, onSelect }]
     recentKey  clave de localStorage para recordar lo último elegido (los
                cinco más recientes salen arriba, bajo «Recientes», con el
                buscador vacío). `null` no recuerda nada
     placeholder, empty

   La búsqueda no distingue mayúsculas ni tildes, y busca cada palabra por
   separado en el nombre, el grupo, la pista y las palabras clave. Flechas
   para moverse, Intro para elegir, Esc para cerrar (el foco vuelve adonde
   estaba). En el teléfono ocupa la pantalla, con el buscador arriba y la
   lista hasta el borde del teclado. El AppShell la monta sola si se le pasa
   `commands`. */

const normalizar = (t) => String(t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const RECIENTES = 5;

function leerRecientes(clave) {
  if (!clave || typeof localStorage === 'undefined') return [];
  try {
    const v = JSON.parse(localStorage.getItem(clave) ?? '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function filterCommands(items, consulta) {
  const palabras = normalizar(consulta).split(/\s+/).filter(Boolean);
  if (!palabras.length) return items;
  return items.filter((it) => {
    const texto = normalizar(`${it.label} ${it.group ?? ''} ${it.hint ?? ''} ${it.keywords ?? ''}`);
    return palabras.every((p) => texto.includes(p));
  });
}

export function CommandPalette({ open, onClose, items = [], recentKey = 'hrl_recientes', placeholder = 'Buscar una pantalla o una acción', empty = 'Nada coincide con lo que escribió. Pruebe con otra palabra.' }) {
  if (!open) return null;
  return <Paleta onClose={onClose} items={items} recentKey={recentKey} placeholder={placeholder} empty={empty} />;
}

function Paleta({ onClose, items, recentKey, placeholder, empty }) {
  const base = useId();
  const idLista = `${base}-lista`;
  const [consulta, setConsulta] = useState('');
  const [activo, setActivo] = useState(0);
  const [recientes] = useState(() => leerRecientes(recentKey));
  const lista = useRef(null);
  const origen = useRef(typeof document !== 'undefined' ? document.activeElement : null);
  const { leaving, close } = useExitAnimation(() => {
    onClose?.();
    const el = origen.current;
    if (el) requestAnimationFrame(() => devolverFoco(el));
  });
  useBackClose(true, close);

  /* Con el buscador vacío, lo reciente arriba (sin repetirlo abajo). */
  const filas = useMemo(() => {
    if (consulta.trim()) return filterCommands(items, consulta);
    const porId = new Map(items.map((it) => [it.id, it]));
    const rec = recientes.map((id) => porId.get(id)).filter(Boolean).map((it) => ({ ...it, group: 'Recientes', reciente: true }));
    const ids = new Set(rec.map((r) => r.id));
    return [...rec, ...items.filter((it) => !ids.has(it.id))];
  }, [items, consulta, recientes]);

  useEffect(() => {
    const tecla = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close();
      }
    };
    window.addEventListener('keydown', tecla, true);
    return () => window.removeEventListener('keydown', tecla, true);
  }, [close]);

  const elegir = (it) => {
    if (recentKey && typeof localStorage !== 'undefined') {
      const nuevos = [it.id, ...leerRecientes(recentKey).filter((x) => x !== it.id)].slice(0, RECIENTES);
      try {
        localStorage.setItem(recentKey, JSON.stringify(nuevos));
      } catch {
        /* Sin almacenamiento (modo privado lleno): se elige igual. */
      }
    }
    origen.current = null;
    onClose?.();
    it.onSelect?.();
  };

  const ver = (i) => lista.current?.querySelector(`[data-indice="${i}"]`)?.scrollIntoView?.({ block: 'nearest' });
  const mover = (i) => {
    const n = filas.length;
    if (!n) return;
    const sig = (i + n) % n;
    setActivo(sig);
    ver(sig);
  };

  let grupoAnterior = null;

  return createPortal(
    <div className={`hrl-portal hrl-paleta-velo${leaving ? ' hrl-paleta-velo--saliendo' : ''}`} onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className={`hrl-paleta${leaving ? ' hrl-paleta--saliendo' : ''}`} role="dialog" aria-modal="true" aria-label="Búsqueda">
        <div className="hrl-paleta__buscar">
          <Icon name="sh-search" size={19} style={{ color: 'var(--subtle-foreground)', flex: '0 0 auto' }} />
          <input
            className="hrl-paleta__entrada"
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={idLista}
            aria-activedescendant={filas[activo] ? `${idLista}-${activo}` : undefined}
            aria-autocomplete="list"
            aria-label={placeholder}
            placeholder={placeholder}
            value={consulta}
            autoFocus
            enterKeyHint="go"
            onChange={(e) => {
              setConsulta(e.target.value);
              setActivo(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                mover(activo + (e.key === 'ArrowDown' ? 1 : -1));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                if (filas[activo]) elegir(filas[activo]);
              }
            }}
          />
          <button type="button" className="hrl-paleta__cerrar" onClick={close}>
            <span className="hrl-paleta__esc" aria-hidden="true">Esc</span>
            <span className="hrl-paleta__cancelar">Cancelar</span>
          </button>
        </div>

        <ul className="hrl-paleta__lista" role="listbox" id={idLista} aria-label="Resultados" ref={lista}>
          {filas.length === 0 && <li className="hrl-paleta__vacio">{empty}</li>}
          {filas.map((it, i) => {
            const grupo = it.group ?? 'Otros';
            const cabecera = grupo !== grupoAnterior ? grupo : null;
            grupoAnterior = grupo;
            return [
              cabecera && (
                <li key={`g-${cabecera}-${i}`} className="hrl-paleta__grupo" role="presentation">
                  {cabecera}
                </li>
              ),
              <li
                key={`${it.reciente ? 'r' : 'i'}-${it.id}`}
                id={`${idLista}-${i}`}
                data-indice={i}
                role="option"
                aria-selected={i === activo}
                className={`hrl-paleta__opcion${i === activo ? ' hrl-paleta__opcion--activa' : ''}`}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => elegir(it)}
                onMouseMove={() => i !== activo && setActivo(i)}
              >
                <span className="hrl-paleta__icono">
                  <Icon name={it.reciente ? 'sh-clock' : (it.icon ?? 'sh-arrow-right')} size={17} />
                </span>
                <span className="hrl-paleta__texto">
                  {it.label}
                  {it.hint && <span className="hrl-paleta__pista">{it.hint}</span>}
                </span>
                {i === activo && (
                  <span className="hrl-paleta__intro" aria-hidden="true">
                    Intro
                  </span>
                )}
              </li>,
            ];
          })}
        </ul>
        <p className="hrl-oculto-visual" aria-live="polite">
          {consulta ? `${filas.length} ${filas.length === 1 ? 'resultado' : 'resultados'}` : ''}
        </p>
      </div>
    </div>,
    document.body,
  );
}
