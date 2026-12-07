import { useEffect, useLayoutEffect, useState } from "react";
import { devolverFoco } from "./focus.js";
const TABULABLES = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  'input:not([disabled]):not([type="hidden"])',
  "select:not([disabled])",
  "textarea:not([disabled])",
  "iframe",
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])'
].join(",");
function tabulables(contenedor) {
  if (!contenedor) return [];
  return [...contenedor.querySelectorAll(TABULABLES)].filter(
    (el) => !el.closest("[inert]") && el.getClientRects().length > 0
  );
}
const pila = [];
const inertes = /* @__PURE__ */ new Map();
const LIBRES = '[aria-live], [role="status"], [role="alert"], script, style, link, template';
function aislar(capa) {
  const propios = [];
  for (const hijo of document.body.children) {
    if (hijo === capa || hijo.contains(capa) || hijo.matches(LIBRES)) continue;
    const n = inertes.get(hijo);
    if (n === void 0) {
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
function useModalLayer({ refCapa, refPanel, onEscape, initialFocus, destinos = [] }) {
  const [disparador] = useState(() => typeof document === "undefined" ? null : document.activeElement);
  useLayoutEffect(() => {
    const capa = refCapa.current;
    const panel = refPanel.current ?? capa;
    if (!capa) return void 0;
    pila.push(capa);
    const propios = aislar(capa);
    const yaDentro = panel.contains(document.activeElement) && document.activeElement !== panel;
    const destino = initialFocus?.current ?? panel.querySelector("[data-autofocus]") ?? (yaDentro ? document.activeElement : null) ?? destinos.map((r) => tabulables(r.current)[0]).find(Boolean) ?? panel;
    destino.focus({ preventScroll: true });
    return () => {
      const i = pila.indexOf(capa);
      if (i >= 0) pila.splice(i, 1);
      liberar(propios);
      if (disparador?.isConnected) devolverFoco(disparador);
    };
  }, []);
  useEffect(() => {
    const alTeclear = (e) => {
      const capa = refCapa.current;
      if (!capa || pila[pila.length - 1] !== capa) return;
      if (e.key === "Escape") {
        e.stopPropagation();
        onEscape?.();
        return;
      }
      if (e.key !== "Tab") return;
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
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [refCapa, refPanel, onEscape]);
}
export {
  tabulables,
  useModalLayer
};
//# sourceMappingURL=capas.js.map
