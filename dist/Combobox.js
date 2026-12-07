import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Fragment as Fragment2, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./icons.js";
import { Tooltip } from "./Tooltip.js";
import { Button } from "./Button.js";
import { devolverFoco } from "./focus.js";
import { normalizar, useAnchoredPanel, useCloseOutside } from "./flotante.js";
function aOpcion(o) {
  return typeof o === "string" ? { value: o, label: o } : o;
}
function aplanar(options, groups) {
  if (groups?.length) {
    return groups.flatMap((g) => (g.options ?? []).map((o) => ({ ...aOpcion(o), grupo: g.label })));
  }
  return options.map(aOpcion);
}
function Campo({ base, label, required, info, labelHidden, error, hint, children, after }) {
  const etiqueta = /* @__PURE__ */ jsxs(Fragment, { children: [
    label,
    required && /* @__PURE__ */ jsx("span", { className: "hrl-field__req", children: "*" }),
    info && /* @__PURE__ */ jsx(Icon, { name: "sh-info", size: 14, style: { color: "var(--subtle-foreground)", flex: "0 0 auto" } })
  ] });
  return /* @__PURE__ */ jsxs("div", { className: `hrl-field${error ? " hrl-field--error" : ""}`, children: [
    info ? /* @__PURE__ */ jsx(Tooltip, { title: label, body: info, as: "span", children: /* @__PURE__ */ jsx("span", { id: `${base}-etiqueta`, className: "hrl-field__label", style: { cursor: "help" }, children: etiqueta }) }) : /* @__PURE__ */ jsx("span", { id: `${base}-etiqueta`, className: labelHidden ? "hrl-oculto-visual" : "hrl-field__label", children: etiqueta }),
    children,
    after,
    error && /* @__PURE__ */ jsxs("span", { className: "hrl-field__error", id: `${base}-error`, children: [
      /* @__PURE__ */ jsx(Icon, { name: "sh-crit", size: 15 }),
      error
    ] }),
    hint && /* @__PURE__ */ jsx("span", { className: "hrl-field__hint", id: `${base}-pista`, children: hint })
  ] });
}
function useLista({ options, groups, onSearch, onCreate, multiple, alElegir }) {
  const [abierto, setAbierto] = useState(false);
  const [texto, setTexto] = useState("");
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
    setTexto("");
    onSearch?.("");
    if (conFoco) devolverFoco(refDisparador.current);
  }, []);
  const abrir = () => {
    setActivo(0);
    setAbierto(true);
  };
  const colocacion = useAnchoredPanel(abierto, refDisparador, refPanel);
  const colocada = Boolean(colocacion);
  useEffect(() => {
    if (abierto && colocada) refBuscador.current?.focus({ preventScroll: true });
  }, [abierto, colocada]);
  useEffect(() => {
    if (!abierto) return;
    refPanel.current?.querySelector('[data-activa="true"]')?.scrollIntoView?.({ block: "nearest" });
  }, [abierto, activo]);
  const elegir = (i) => {
    if (i >= visibles.length) {
      onCreate?.(texto.trim());
      if (multiple) setTexto("");
      else cerrar();
      return;
    }
    const o = visibles[i];
    if (!o || o.disabled) return;
    alElegir(o);
    if (!multiple) cerrar();
  };
  useEffect(() => {
    if (!abierto) return void 0;
    const alTeclear = (e) => {
      const panel = refPanel.current;
      if (!panel?.contains(document.activeElement)) return;
      if (e.key !== "Escape" && e.key !== "Tab") return;
      e.preventDefault();
      e.stopPropagation();
      if (e.key === "Tab") {
        const enfocables = [...panel.querySelectorAll("input, button:not([disabled])")];
        const siguiente = enfocables.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1);
        if (siguiente >= 0 && siguiente < enfocables.length) {
          enfocables[siguiente].focus();
          return;
        }
      }
      cerrar();
    };
    window.addEventListener("keydown", alTeclear, true);
    return () => window.removeEventListener("keydown", alTeclear, true);
  }, [abierto, cerrar]);
  const alTeclearBuscador = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActivo((v) => total ? (v + 1) % total : 0);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActivo((v) => total ? (v - 1 + total) % total : 0);
    } else if (e.key === "Home") {
      e.preventDefault();
      setActivo(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActivo(Math.max(0, total - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (total) elegir(activo);
    }
  };
  useCloseOutside(abierto, [refDisparador, refPanel], cerrar);
  return {
    abierto,
    abrir,
    cerrar,
    texto,
    setTexto,
    activo,
    setActivo,
    visibles,
    crear,
    total,
    elegir,
    refDisparador,
    refPanel,
    refBuscador,
    colocacion,
    alTeclearBuscador
  };
}
function Panel({ lista, id, label, searchPlaceholder, emptyText, loading, createLabel, onSearch, esElegida, multiple, pie }) {
  const { texto, setTexto, activo, setActivo, visibles, crear, elegir, refPanel, refBuscador, colocacion, alTeclearBuscador } = lista;
  const idLista = `${id}-lista`;
  const idOpcion = (i) => `${id}-op-${i}`;
  let grupoAnterior;
  return createPortal(
    /* @__PURE__ */ jsxs(
      "div",
      {
        ref: refPanel,
        className: `hrl-portal hrl-menu hrl-combo__panel${colocacion?.haciaAbajo === false ? " hrl-menu--arriba" : ""}`,
        style: {
          top: colocacion?.top,
          bottom: colocacion?.bottom,
          left: colocacion?.left ?? 0,
          width: colocacion?.width,
          maxHeight: colocacion?.maxHeight,
          visibility: colocacion ? void 0 : "hidden"
        },
        children: [
          /* @__PURE__ */ jsxs("span", { className: "hrl-field__wrap hrl-combo__buscar", children: [
            /* @__PURE__ */ jsx(Icon, { name: "sh-search", size: 16, style: { color: "var(--subtle-foreground)", flex: "0 0 auto" } }),
            /* @__PURE__ */ jsx(
              "input",
              {
                ref: refBuscador,
                className: "hrl-field__input",
                role: "combobox",
                "aria-expanded": "true",
                "aria-controls": idLista,
                "aria-autocomplete": "list",
                "aria-activedescendant": lista.total ? idOpcion(activo) : void 0,
                "aria-label": `Buscar en ${label}`,
                placeholder: searchPlaceholder,
                value: texto,
                autoComplete: "off",
                onChange: (e) => {
                  setTexto(e.target.value);
                  setActivo(0);
                  onSearch?.(e.target.value);
                },
                onKeyDown: alTeclearBuscador
              }
            ),
            loading && /* @__PURE__ */ jsx("span", { className: "hrl-cargando__aro hrl-combo__aro", "aria-hidden": "true" })
          ] }),
          /* @__PURE__ */ jsxs("ul", { id: idLista, role: "listbox", "aria-label": label, "aria-multiselectable": multiple || void 0, className: "hrl-combo__lista", children: [
            visibles.map((o, i) => {
              const encabezado = o.grupo && o.grupo !== grupoAnterior ? o.grupo : null;
              grupoAnterior = o.grupo;
              const elegida = esElegida(o.value);
              return /* @__PURE__ */ jsxs(Fragment2, { children: [
                encabezado && /* @__PURE__ */ jsx("li", { role: "presentation", className: "hrl-combo__grupo", children: encabezado }),
                /* @__PURE__ */ jsxs(
                  "li",
                  {
                    id: idOpcion(i),
                    role: "option",
                    "aria-selected": elegida,
                    "aria-disabled": o.disabled || void 0,
                    "data-activa": i === activo,
                    className: `hrl-combo__opcion${i === activo ? " hrl-combo__opcion--activa" : ""}`,
                    onMouseDown: (e) => e.preventDefault(),
                    onMouseMove: () => i !== activo && setActivo(i),
                    onClick: () => elegir(i),
                    children: [
                      multiple && /* @__PURE__ */ jsx("span", { className: `hrl-combo__casilla${elegida ? " hrl-combo__casilla--on" : ""}`, "aria-hidden": "true", children: elegida && /* @__PURE__ */ jsx(Icon, { name: "sh-check", size: 12 }) }),
                      /* @__PURE__ */ jsxs("span", { className: "hrl-combo__texto", children: [
                        /* @__PURE__ */ jsx("span", { children: o.label }),
                        o.description && /* @__PURE__ */ jsx("span", { className: "hrl-combo__desc", children: o.description })
                      ] }),
                      !multiple && elegida && /* @__PURE__ */ jsx(Icon, { name: "sh-check", size: 16, style: { color: "var(--primary)", flex: "0 0 auto" } })
                    ]
                  }
                )
              ] }, String(o.value));
            }),
            crear && /* @__PURE__ */ jsxs(
              "li",
              {
                id: idOpcion(visibles.length),
                role: "option",
                "aria-selected": "false",
                "data-activa": activo === visibles.length,
                className: `hrl-combo__opcion hrl-combo__crear${activo === visibles.length ? " hrl-combo__opcion--activa" : ""}`,
                onMouseDown: (e) => e.preventDefault(),
                onMouseMove: () => setActivo(visibles.length),
                onClick: () => elegir(visibles.length),
                children: [
                  /* @__PURE__ */ jsx(Icon, { name: "sh-plus", size: 16 }),
                  /* @__PURE__ */ jsx("span", { className: "hrl-combo__texto", children: /* @__PURE__ */ jsx("span", { children: createLabel ? `${createLabel}: \xAB${texto.trim()}\xBB` : `Crear \xAB${texto.trim()}\xBB` }) })
                ]
              }
            )
          ] }),
          !visibles.length && !crear && /* @__PURE__ */ jsx("p", { className: "hrl-combo__vacio", role: "status", children: loading ? "Buscando\u2026" : emptyText }),
          pie
        ]
      }
    ),
    document.body
  );
}
function Combobox({
  label = "Campo",
  options = [],
  groups,
  value = null,
  onChange,
  placeholder = "Seleccionar\u2026",
  searchPlaceholder = "Buscar\u2026",
  emptyText = "Ninguna opci\xF3n coincide.",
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
  valueLabel
}) {
  const base = useId();
  const todas = useMemo(() => aplanar(options, groups), [options, groups]);
  const elegida = todas.find((o) => o.value === value);
  const texto = elegida?.label ?? (value != null ? valueLabel ?? String(value) : "");
  const lista = useLista({
    options,
    groups,
    onSearch,
    onCreate,
    multiple: false,
    alElegir: (o) => onChange?.(o.value, o)
  });
  const describe = [error && `${base}-error`, hint && `${base}-pista`].filter(Boolean).join(" ") || void 0;
  return /* @__PURE__ */ jsxs(Campo, { base, label, required, info, labelHidden, error, hint, children: [
    /* @__PURE__ */ jsxs("span", { className: "hrl-field__wrap hrl-combo", children: [
      /* @__PURE__ */ jsx(
        "button",
        {
          ref: lista.refDisparador,
          type: "button",
          className: `hrl-field__input hrl-combo__valor${texto ? "" : " hrl-combo__valor--vacio"}`,
          "aria-haspopup": "listbox",
          "aria-expanded": lista.abierto,
          "aria-labelledby": `${base}-etiqueta ${base}-valor`,
          "aria-invalid": error ? true : void 0,
          "aria-describedby": describe,
          "aria-required": required || void 0,
          disabled,
          onClick: () => lista.abierto ? lista.cerrar() : lista.abrir(),
          onKeyDown: (e) => {
            if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !lista.abierto) {
              e.preventDefault();
              lista.abrir();
            }
          },
          children: /* @__PURE__ */ jsx("span", { id: `${base}-valor`, children: texto || placeholder })
        }
      ),
      clearable && value != null && !disabled && /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-field__ver", "aria-label": `Quitar ${texto}`, onClick: () => onChange?.(null, null), children: /* @__PURE__ */ jsx(Icon, { name: "sh-close", size: 14 }) }),
      /* @__PURE__ */ jsx(Icon, { name: "sh-chevron-down", size: 16, style: { color: "var(--subtle-foreground)", flex: "0 0 auto", pointerEvents: "none" } })
    ] }),
    lista.abierto && /* @__PURE__ */ jsx(
      Panel,
      {
        lista,
        id: base,
        label,
        searchPlaceholder,
        emptyText,
        loading,
        createLabel,
        onSearch,
        esElegida: (v) => v === value
      }
    )
  ] });
}
function MultiCombobox({
  label = "Campo",
  options = [],
  groups,
  value = [],
  onChange,
  placeholder = "Seleccionar\u2026",
  searchPlaceholder = "Buscar\u2026",
  emptyText = "Ninguna opci\xF3n coincide.",
  onSearch,
  loading = false,
  onCreate,
  createLabel,
  max,
  doneLabel = "Listo",
  required = false,
  disabled = false,
  error,
  hint,
  info,
  labelHidden = false,
  /* (value) => etiqueta, para los elegidos que no están en `options` (búsqueda
     en servidor). */
  valueLabel
}) {
  const base = useId();
  const todas = useMemo(() => aplanar(options, groups), [options, groups]);
  const etiquetaDe = (v) => todas.find((o) => o.value === v)?.label ?? valueLabel?.(v) ?? String(v);
  const lleno = max != null && value.length >= max;
  const lista = useLista({
    options,
    groups,
    onSearch,
    onCreate,
    multiple: true,
    alElegir: (o) => {
      if (value.includes(o.value)) onChange?.(value.filter((v) => v !== o.value));
      else if (!lleno) onChange?.([...value, o.value]);
    }
  });
  const describe = [error && `${base}-error`, hint && `${base}-pista`].filter(Boolean).join(" ") || void 0;
  const resumen = value.length === 0 ? placeholder : value.length === 1 ? etiquetaDe(value[0]) : `${value.length} seleccionados`;
  const fichas = value.length > 0 && /* @__PURE__ */ jsx("ul", { className: "hrl-combo__fichas", "aria-label": `${label}: seleccionados`, children: value.map((v) => /* @__PURE__ */ jsxs("li", { className: "hrl-combo__ficha", children: [
    /* @__PURE__ */ jsx("span", { children: etiquetaDe(v) }),
    !disabled && /* @__PURE__ */ jsx("button", { type: "button", "aria-label": `Quitar ${etiquetaDe(v)}`, onClick: () => onChange?.(value.filter((x) => x !== v)), children: /* @__PURE__ */ jsx(Icon, { name: "sh-close", size: 12 }) })
  ] }, String(v))) });
  return /* @__PURE__ */ jsxs(Campo, { base, label, required, info, labelHidden, error, hint, after: fichas, children: [
    /* @__PURE__ */ jsxs("span", { className: "hrl-field__wrap hrl-combo", children: [
      /* @__PURE__ */ jsx(
        "button",
        {
          ref: lista.refDisparador,
          type: "button",
          className: `hrl-field__input hrl-combo__valor${value.length ? "" : " hrl-combo__valor--vacio"}`,
          "aria-haspopup": "listbox",
          "aria-expanded": lista.abierto,
          "aria-labelledby": `${base}-etiqueta ${base}-valor`,
          "aria-invalid": error ? true : void 0,
          "aria-describedby": describe,
          "aria-required": required || void 0,
          disabled,
          onClick: () => lista.abierto ? lista.cerrar() : lista.abrir(),
          onKeyDown: (e) => {
            if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !lista.abierto) {
              e.preventDefault();
              lista.abrir();
            }
          },
          children: /* @__PURE__ */ jsx("span", { id: `${base}-valor`, children: resumen })
        }
      ),
      /* @__PURE__ */ jsx(Icon, { name: "sh-chevron-down", size: 16, style: { color: "var(--subtle-foreground)", flex: "0 0 auto", pointerEvents: "none" } })
    ] }),
    lista.abierto && /* @__PURE__ */ jsx(
      Panel,
      {
        lista,
        id: base,
        label,
        multiple: true,
        searchPlaceholder,
        emptyText,
        loading,
        createLabel,
        onSearch,
        esElegida: (v) => value.includes(v),
        pie: /* @__PURE__ */ jsxs("div", { className: "hrl-combo__pie", children: [
          /* @__PURE__ */ jsx("span", { className: "hrl-combo__cuenta", "aria-live": "polite", children: max != null ? `${value.length} de ${max}` : `${value.length} seleccionados` }),
          /* @__PURE__ */ jsx(Button, { size: "sm", onClick: () => lista.cerrar(), children: doneLabel })
        ] })
      }
    )
  ] });
}
export {
  Combobox,
  MultiCombobox
};
//# sourceMappingURL=Combobox.js.map
