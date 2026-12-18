import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./icons.js";
import { useExitAnimation } from "./useExitAnimation.js";
import { useBackClose } from "./useBackClose.js";
import { devolverFoco } from "./focus.js";
const normalizar = (t) => String(t ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const RECIENTES = 5;
function leerRecientes(clave) {
  if (!clave || typeof localStorage === "undefined") return [];
  try {
    const v = JSON.parse(localStorage.getItem(clave) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
function filterCommands(items, consulta) {
  const palabras = normalizar(consulta).split(/\s+/).filter(Boolean);
  if (!palabras.length) return items;
  return items.filter((it) => {
    const texto = normalizar(`${it.label} ${it.group ?? ""} ${it.hint ?? ""} ${it.keywords ?? ""}`);
    return palabras.every((p) => texto.includes(p));
  });
}
function CommandPalette({ open, onClose, items = [], recentKey = "hrl_recientes", placeholder = "Buscar una pantalla o una acci\xF3n", empty = "Nada coincide con lo que escribi\xF3. Pruebe con otra palabra." }) {
  if (!open) return null;
  return /* @__PURE__ */ jsx(Paleta, { onClose, items, recentKey, placeholder, empty });
}
function Paleta({ onClose, items, recentKey, placeholder, empty }) {
  const base = useId();
  const idLista = `${base}-lista`;
  const [consulta, setConsulta] = useState("");
  const [activo, setActivo] = useState(0);
  const [recientes] = useState(() => leerRecientes(recentKey));
  const lista = useRef(null);
  const origen = useRef(typeof document !== "undefined" ? document.activeElement : null);
  const { leaving, close } = useExitAnimation(() => {
    onClose?.();
    const el = origen.current;
    if (el) requestAnimationFrame(() => devolverFoco(el));
  });
  useBackClose(true, close);
  const filas = useMemo(() => {
    if (consulta.trim()) return filterCommands(items, consulta);
    const porId = new Map(items.map((it) => [it.id, it]));
    const rec = recientes.map((id) => porId.get(id)).filter(Boolean).map((it) => ({ ...it, group: "Recientes", reciente: true }));
    const ids = new Set(rec.map((r) => r.id));
    return [...rec, ...items.filter((it) => !ids.has(it.id))];
  }, [items, consulta, recientes]);
  useEffect(() => {
    const tecla = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close();
      }
    };
    window.addEventListener("keydown", tecla, true);
    return () => window.removeEventListener("keydown", tecla, true);
  }, [close]);
  const elegir = (it) => {
    if (recentKey && typeof localStorage !== "undefined") {
      const nuevos = [it.id, ...leerRecientes(recentKey).filter((x) => x !== it.id)].slice(0, RECIENTES);
      try {
        localStorage.setItem(recentKey, JSON.stringify(nuevos));
      } catch {
      }
    }
    origen.current = null;
    onClose?.();
    it.onSelect?.();
  };
  const ver = (i) => lista.current?.querySelector(`[data-indice="${i}"]`)?.scrollIntoView?.({ block: "nearest" });
  const mover = (i) => {
    const n = filas.length;
    if (!n) return;
    const sig = (i + n) % n;
    setActivo(sig);
    ver(sig);
  };
  let grupoAnterior = null;
  return createPortal(
    /* @__PURE__ */ jsx("div", { className: `hrl-portal hrl-paleta-velo${leaving ? " hrl-paleta-velo--saliendo" : ""}`, onMouseDown: (e) => e.target === e.currentTarget && close(), children: /* @__PURE__ */ jsxs("div", { className: `hrl-paleta${leaving ? " hrl-paleta--saliendo" : ""}`, role: "dialog", "aria-modal": "true", "aria-label": "B\xFAsqueda", children: [
      /* @__PURE__ */ jsxs("div", { className: "hrl-paleta__buscar", children: [
        /* @__PURE__ */ jsx(Icon, { name: "sh-search", size: 19, style: { color: "var(--subtle-foreground)", flex: "0 0 auto" } }),
        /* @__PURE__ */ jsx(
          "input",
          {
            className: "hrl-paleta__entrada",
            type: "text",
            role: "combobox",
            "aria-expanded": "true",
            "aria-controls": idLista,
            "aria-activedescendant": filas[activo] ? `${idLista}-${activo}` : void 0,
            "aria-autocomplete": "list",
            "aria-label": placeholder,
            placeholder,
            value: consulta,
            autoFocus: true,
            enterKeyHint: "go",
            onChange: (e) => {
              setConsulta(e.target.value);
              setActivo(0);
            },
            onKeyDown: (e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                mover(activo + (e.key === "ArrowDown" ? 1 : -1));
              } else if (e.key === "Enter") {
                e.preventDefault();
                if (filas[activo]) elegir(filas[activo]);
              }
            }
          }
        ),
        /* @__PURE__ */ jsxs("button", { type: "button", className: "hrl-paleta__cerrar", onClick: close, children: [
          /* @__PURE__ */ jsx("span", { className: "hrl-paleta__esc", "aria-hidden": "true", children: "Esc" }),
          /* @__PURE__ */ jsx("span", { className: "hrl-paleta__cancelar", children: "Cancelar" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("ul", { className: "hrl-paleta__lista", role: "listbox", id: idLista, "aria-label": "Resultados", ref: lista, children: [
        filas.length === 0 && /* @__PURE__ */ jsx("li", { className: "hrl-paleta__vacio", children: empty }),
        filas.map((it, i) => {
          const grupo = it.group ?? "Otros";
          const cabecera = grupo !== grupoAnterior ? grupo : null;
          grupoAnterior = grupo;
          return [
            cabecera && /* @__PURE__ */ jsx("li", { className: "hrl-paleta__grupo", role: "presentation", children: cabecera }, `g-${cabecera}-${i}`),
            /* @__PURE__ */ jsxs(
              "li",
              {
                id: `${idLista}-${i}`,
                "data-indice": i,
                role: "option",
                "aria-selected": i === activo,
                className: `hrl-paleta__opcion${i === activo ? " hrl-paleta__opcion--activa" : ""}`,
                onPointerDown: (e) => e.preventDefault(),
                onClick: () => elegir(it),
                onMouseMove: () => i !== activo && setActivo(i),
                children: [
                  /* @__PURE__ */ jsx("span", { className: "hrl-paleta__icono", children: /* @__PURE__ */ jsx(Icon, { name: it.reciente ? "sh-clock" : it.icon ?? "sh-arrow-right", size: 17 }) }),
                  /* @__PURE__ */ jsxs("span", { className: "hrl-paleta__texto", children: [
                    it.label,
                    it.hint && /* @__PURE__ */ jsx("span", { className: "hrl-paleta__pista", children: it.hint })
                  ] }),
                  i === activo && /* @__PURE__ */ jsx("span", { className: "hrl-paleta__intro", "aria-hidden": "true", children: "Intro" })
                ]
              },
              `${it.reciente ? "r" : "i"}-${it.id}`
            )
          ];
        })
      ] }),
      /* @__PURE__ */ jsx("p", { className: "hrl-oculto-visual", "aria-live": "polite", children: consulta ? `${filas.length} ${filas.length === 1 ? "resultado" : "resultados"}` : "" })
    ] }) }),
    document.body
  );
}
export {
  CommandPalette,
  filterCommands
};
//# sourceMappingURL=CommandPalette.js.map
