import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./icons.js";
import { useExitAnimation } from "./useExitAnimation.js";
import { useModalLayer } from "./capas.js";
const COMMAND_SHORTCUT = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform ?? "") ? "\u2318 K" : "Ctrl K";
function normalizar(texto) {
  return String(texto ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}
function useCommandShortcut(onOpen, { key = "k", enabled = true } = {}) {
  useEffect(() => {
    if (!enabled) return void 0;
    const alTeclear = (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === key) {
        e.preventDefault();
        onOpen?.();
      }
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [onOpen, key, enabled]);
}
function CommandPalette({ open, ...props }) {
  if (!open) return null;
  return /* @__PURE__ */ jsx(Paleta, { ...props });
}
function Paleta({
  onClose,
  items = [],
  filter = true,
  onQueryChange,
  loading = false,
  maxPerGroup,
  placeholder = "Buscar una secci\xF3n, un registro o una acci\xF3n",
  label = "Buscar en el sistema",
  emptyText = (texto) => `Sin resultados para \xAB${texto}\xBB.`,
  help = "Usa las flechas para moverte, Intro para abrir y Escape para cerrar.",
  shortcut = COMMAND_SHORTCUT
}) {
  const { leaving, close } = useExitAnimation(onClose);
  const [texto, setTexto] = useState("");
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
        (it) => normalizar(it.label).includes(buscado) || normalizar(it.hint).includes(buscado) || it.keywords?.some((k) => normalizar(k).includes(buscado))
      );
    }
    if (maxPerGroup && buscado) {
      const cuenta = {};
      lista = lista.filter((it) => {
        const g = it.group ?? "";
        cuenta[g] = (cuenta[g] ?? 0) + 1;
        return cuenta[g] <= maxPerGroup;
      });
    }
    return lista;
  }, [items, filter, buscado, maxPerGroup]);
  const grupos = visibles.reduce((acc, it, indice) => {
    const ultimo = acc[acc.length - 1];
    const titulo = it.group ?? "";
    if (ultimo && ultimo.titulo === titulo) ultimo.entradas.push({ it, indice });
    else acc.push({ titulo, entradas: [{ it, indice }] });
    return acc;
  }, []);
  const total = visibles.length;
  const activoReal = total ? Math.min(activo, total - 1) : -1;
  const idOpcion = (i) => `${id}-op-${i}`;
  useEffect(() => {
    refLista.current?.querySelector('[data-activa="true"]')?.scrollIntoView?.({ block: "nearest" });
  }, [activoReal]);
  const elegir = (it) => {
    if (!it) return;
    close();
    it.onSelect?.();
  };
  const alTeclear = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (total) setActivo((activoReal + 1) % total);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (total) setActivo((activoReal - 1 + total) % total);
    } else if (e.key === "Enter") {
      e.preventDefault();
      elegir(visibles[activoReal]);
    }
  };
  return createPortal(
    /* @__PURE__ */ jsx(
      "div",
      {
        ref: refCapa,
        className: `hrl-portal hrl-modal-overlay hrl-paleta-overlay${leaving ? " hrl-modal-overlay--saliendo" : ""}`,
        onMouseDown: (e) => e.target === e.currentTarget && close(),
        children: /* @__PURE__ */ jsxs("div", { ref: refPanel, tabIndex: -1, className: "hrl-modal hrl-paleta", role: "dialog", "aria-modal": "true", "aria-label": label, children: [
          /* @__PURE__ */ jsxs("div", { className: "hrl-paleta__buscar", children: [
            /* @__PURE__ */ jsx(Icon, { name: "sh-search", size: 18, style: { color: "var(--subtle-foreground)", flex: "0 0 auto" } }),
            /* @__PURE__ */ jsx(
              "input",
              {
                ref: refBuscador,
                className: "hrl-paleta__input",
                role: "combobox",
                "aria-expanded": "true",
                "aria-controls": `${id}-lista`,
                "aria-autocomplete": "list",
                "aria-activedescendant": activoReal >= 0 ? idOpcion(activoReal) : void 0,
                "aria-label": label,
                "aria-describedby": `${id}-ayuda`,
                placeholder,
                autoComplete: "off",
                spellCheck: false,
                value: texto,
                onChange: (e) => {
                  setTexto(e.target.value);
                  setActivo(0);
                  onQueryChange?.(e.target.value);
                },
                onKeyDown: alTeclear
              }
            ),
            loading && /* @__PURE__ */ jsx("span", { className: "hrl-cargando__aro hrl-paleta__aro", "aria-hidden": "true" }),
            shortcut && /* @__PURE__ */ jsx("kbd", { className: "hrl-paleta__atajo", "aria-hidden": "true", children: shortcut })
          ] }),
          /* @__PURE__ */ jsx("div", { ref: refLista, id: `${id}-lista`, role: "listbox", "aria-label": "Resultados", "aria-busy": loading || void 0, className: "hrl-paleta__lista", children: grupos.map((g, gi) => /* @__PURE__ */ jsxs("div", { role: "group", "aria-labelledby": g.titulo ? `${id}-g${gi}` : void 0, className: "hrl-paleta__grupo", children: [
            g.titulo && /* @__PURE__ */ jsx("div", { id: `${id}-g${gi}`, className: "hrl-paleta__titulo", role: "presentation", children: g.titulo }),
            g.entradas.map(({ it, indice }) => /* @__PURE__ */ jsxs(
              "div",
              {
                id: idOpcion(indice),
                role: "option",
                "aria-selected": indice === activoReal,
                "data-activa": indice === activoReal,
                className: `hrl-paleta__item${indice === activoReal ? " hrl-paleta__item--activo" : ""}`,
                onMouseDown: (e) => e.preventDefault(),
                onMouseMove: () => indice !== activoReal && setActivo(indice),
                onClick: () => elegir(it),
                children: [
                  it.icon && /* @__PURE__ */ jsx("span", { className: "hrl-paleta__icono", "aria-hidden": "true", children: /* @__PURE__ */ jsx(Icon, { name: it.icon, size: 16 }) }),
                  /* @__PURE__ */ jsxs("span", { className: "hrl-paleta__texto", children: [
                    /* @__PURE__ */ jsx("span", { className: `hrl-paleta__etiqueta${it.mono ? " hrl-paleta__etiqueta--mono" : ""}`, children: it.label }),
                    it.hint && /* @__PURE__ */ jsx("span", { className: "hrl-paleta__pista", children: it.hint })
                  ] }),
                  /* @__PURE__ */ jsx("span", { className: "hrl-paleta__intro", "aria-hidden": "true", children: "\u21B5" })
                ]
              },
              it.id
            ))
          ] }, `${g.titulo}-${gi}`)) }),
          /* @__PURE__ */ jsx("div", { className: "hrl-paleta__estado", "aria-live": "polite", children: loading ? /* @__PURE__ */ jsx("p", { children: "Buscando\u2026" }) : total === 0 ? /* @__PURE__ */ jsx("p", { children: emptyText(texto.trim()) }) : null }),
          /* @__PURE__ */ jsx("p", { id: `${id}-ayuda`, className: "hrl-paleta__ayuda", children: help })
        ] })
      }
    ),
    document.body
  );
}
export {
  COMMAND_SHORTCUT,
  CommandPalette,
  useCommandShortcut
};
//# sourceMappingURL=CommandPalette.js.map
