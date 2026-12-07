import { useEffect, useLayoutEffect, useState } from 'react';
import { devolverFoco } from './focus.js';

/* Capas modales: el diálogo, el cajón y la paleta de comandos (§ 3.1 del
   contrato). Lo que comparten, en un solo sitio:

     1. Foco adentro al abrir: `initialFocus` → [data-autofocus] → lo que ya
        se enfocó solo (un `autoFocus`) → primer control del cuerpo → primera
        acción del pie → la capa misma.
     2. Fondo inerte: todo lo que cuelga de <body> salvo la capa queda `inert`.
        Ni el Tab ni el lector de pantalla llegan a lo que la capa tapa.
     3. Tab y Shift+Tab dan la vuelta dentro de la capa.
     4. Esc cierra solo la capa de arriba: con un diálogo abierto sobre otro,
        el primer Esc cierra la confirmación y el segundo, el diálogo.
     5. Al cerrar, el foco vuelve a quien abrió la capa.

   No es API pública: los componentes del kit lo usan por dentro. Un modal
   hecho a mano en un proyecto es justo lo que este módulo evita. */

const TABULABLES = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export function tabulables(contenedor) {
  if (!contenedor) return [];
  return [...contenedor.querySelectorAll(TABULABLES)].filter(
    (el) => !el.closest('[inert]') && el.getClientRects().length > 0,
  );
}

/* Capas abiertas, de abajo arriba. Solo la última atiende Esc y Tab. */
const pila = [];

/* Cuántas capas pidieron que un hijo de <body> quede inerte: con dos capas
   abiertas, cerrar la de arriba no puede devolverle la vida al fondo. */
const inertes = new Map();

/* Lo que no se apaga aunque quede detrás: los avisos (`Toast`, `role=status`)
   tienen que seguir anunciándose mientras hay un diálogo abierto. */
const LIBRES = '[aria-live], [role="status"], [role="alert"], script, style, link, template';

function aislar(capa) {
  const propios = [];
  for (const hijo of document.body.children) {
    if (hijo === capa || hijo.contains(capa) || hijo.matches(LIBRES)) continue;
    const n = inertes.get(hijo);
    if (n === undefined) {
      /* Ya era inerte por decisión de otro (no nuestra): no se toca. */
      if (hijo.inert) continue;
      hijo.inert = true;
      inertes.set(hijo, 1);
    } else {
      inertes.set(hijo, n + 1);
    }
    propios.push(hijo);
  }
  return propios;
}

function liberar(propios) {
  for (const el of propios) {
    const n = (inertes.get(el) ?? 1) - 1;
    if (n <= 0) {
      inertes.delete(el);
      el.inert = false;
    } else {
      inertes.set(el, n);
    }
  }
}

/* refCapa   el nodo que cuelga de <body> (el overlay del portal).
   refPanel  el elemento con role="dialog": recibe el foco si no hay otro.
   onEscape  normalmente el `close` de useExitAnimation.
   destinos  refs donde buscar el primer control, en orden (cuerpo, pie). */
export function useModalLayer({ refCapa, refPanel, onEscape, initialFocus, destinos = [] }) {
  /* Quién tenía el foco se lee al renderizar, antes de montar: en el efecto
     ya sería el campo con `autoFocus` de dentro de la capa. */
  const [disparador] = useState(() => (typeof document === 'undefined' ? null : document.activeElement));

  useLayoutEffect(() => {
    const capa = refCapa.current;
    const panel = refPanel.current ?? capa;
    if (!capa) return undefined;

    pila.push(capa);
    const propios = aislar(capa);

    const yaDentro = panel.contains(document.activeElement) && document.activeElement !== panel;
    const destino =
      initialFocus?.current ??
      panel.querySelector('[data-autofocus]') ??
      (yaDentro ? document.activeElement : null) ??
      destinos.map((r) => tabulables(r.current)[0]).find(Boolean) ??
      panel;
    destino.focus({ preventScroll: true });

    return () => {
      const i = pila.indexOf(capa);
      if (i >= 0) pila.splice(i, 1);
      liberar(propios);
      /* Si quien abrió ya no está (se borró la fila que tenía el botón), el
         foco no se fuerza a ningún otro sitio. */
      if (disparador?.isConnected) devolverFoco(disparador);
    };
    // Solo al montar y desmontar: la capa no cambia de identidad mientras vive.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const alTeclear = (e) => {
      const capa = refCapa.current;
      if (!capa || pila[pila.length - 1] !== capa) return;
      if (e.key === 'Escape') {
        /* Un menú o un combo abiertos dentro de la capa atienden su Esc antes
           (en captura) y lo detienen; si llega aquí, es para la capa. */
        e.stopPropagation();
        onEscape?.();
        return;
      }
      if (e.key !== 'Tab') return;
      const panel = refPanel.current ?? capa;
      const lista = tabulables(panel);
      if (lista.length === 0) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const primero = lista[0];
      const ultimo = lista[lista.length - 1];
      const dentro = panel.contains(document.activeElement);
      if (e.shiftKey && (document.activeElement === primero || !dentro)) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && (document.activeElement === ultimo || !dentro)) {
        e.preventDefault();
        primero.focus();
      }
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [refCapa, refPanel, onEscape]);
}
