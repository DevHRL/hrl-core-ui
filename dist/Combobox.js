import { jsx, jsxs } from "react/jsx-runtime";
import { useId, useMemo, useRef, useState } from "react";
import { Icon } from "./icons.js";
import { Capa, useEsTelefono } from "./Capa.js";
const normalizar = (t) => String(t ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
function Combobox({
  label = "Opci\xF3n",
  options = [],
  value = null,
  onChange,
  placeholder = "Elegir\u2026",
  searchPlaceholder = "Buscar",
  empty = "Ninguna opci\xF3n coincide con la b\xFAsqueda.",
  clearable = false,
  required = false,
  error,
  hint,
  id,
  disabled = false,
  labelHidden = false
}) {
  const base = useId();
  const idBoton = id ?? `${base}-boton`;
  const idLista = `${base}-lista`;
  const idError = error ? `${base}-error` : void 0;
  const idPista = hint ? `${base}-pista` : void 0;
  const boton = useRef(null);
  const lista = useRef(null);
  const telefono = useEsTelefono();
  const [abierto, setAbierto] = useState(false);
  const [consulta, setConsulta] = useState("");
  const [activo, setActivo] = useState(0);
  const opciones = useMemo(() => options.map((o) => typeof o === "string" ? { value: o, label: o } : o), [options]);
  const filtradas = useMemo(() => {
    const q = normalizar(consulta.trim());
    return q ? opciones.filter((o) => normalizar(`${o.label} ${o.hint ?? ""} ${o.group ?? ""}`).includes(q)) : opciones;
  }, [opciones, consulta]);
  const elegida = opciones.find((o) => o.value === value);
  const abrir = () => {
    setConsulta("");
    setActivo(Math.max(0, opciones.findIndex((o) => o.value === value)));
    setAbierto(true);
  };
  const cerrar = () => {
    setAbierto(false);
    boton.current?.focus();
  };
  const elegir = (o) => {
    onChange?.(o.value);
    cerrar();
  };
  const ver = (i) => lista.current?.querySelector(`[data-indice="${i}"]`)?.scrollIntoView?.({ block: "nearest" });
  const tecla = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = filtradas.length;
      if (!n) return;
      const sig = e.key === "ArrowDown" ? (activo + 1) % n : (activo - 1 + n) % n;
      setActivo(sig);
      ver(sig);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const sig = e.key === "Home" ? 0 : filtradas.length - 1;
      setActivo(sig);
      ver(sig);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtradas[activo]) elegir(filtradas[activo]);
    }
  };
  let grupoAnterior = null;
  return /* @__PURE__ */ jsxs("div", { className: ["hrl-field", error && "hrl-field--error", disabled && "hrl-field--deshabilitado"].filter(Boolean).join(" "), children: [
    /* @__PURE__ */ jsxs("span", { id: `${base}-etiqueta`, className: labelHidden ? "hrl-oculto-visual" : "hrl-field__label", children: [
      label,
      required && /* @__PURE__ */ jsx("span", { className: "hrl-field__req", children: "*" })
    ] }),
    /* @__PURE__ */ jsxs(
      "button",
      {
        ref: boton,
        id: idBoton,
        type: "button",
        className: "hrl-field__wrap hrl-combo__disparador",
        onClick: () => abierto ? cerrar() : abrir(),
        onKeyDown: (e) => {
          if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !abierto) {
            e.preventDefault();
            abrir();
          }
        },
        disabled,
        "aria-haspopup": "listbox",
        "aria-expanded": abierto,
        "aria-labelledby": `${base}-etiqueta ${idBoton}`,
        "aria-invalid": error ? true : void 0,
        "aria-describedby": [idError, idPista].filter(Boolean).join(" ") || void 0,
        children: [
          /* @__PURE__ */ jsx("span", { className: elegida ? "hrl-combo__valor" : "hrl-combo__valor hrl-combo__valor--vacio", children: elegida ? elegida.label : placeholder }),
          /* @__PURE__ */ jsx(Icon, { name: "sh-chevron-down", size: 16, style: { color: "var(--subtle-foreground)", flex: "0 0 auto" } })
        ]
      }
    ),
    error && /* @__PURE__ */ jsxs("span", { className: "hrl-field__error", id: idError, children: [
      /* @__PURE__ */ jsx(Icon, { name: "sh-crit", size: 15 }),
      error
    ] }),
    hint && /* @__PURE__ */ jsx("span", { className: "hrl-field__hint", id: idPista, children: hint }),
    abierto && /* @__PURE__ */ jsxs(Capa, { ancla: boton, onClose: cerrar, titulo: label, className: "hrl-combo", children: [
      /* @__PURE__ */ jsxs("div", { className: "hrl-combo__buscar", children: [
        /* @__PURE__ */ jsx(Icon, { name: "sh-search", size: 16, style: { color: "var(--subtle-foreground)", flex: "0 0 auto" } }),
        /* @__PURE__ */ jsx(
          "input",
          {
            className: "hrl-combo__entrada",
            type: "text",
            role: "combobox",
            "aria-expanded": "true",
            "aria-controls": idLista,
            "aria-activedescendant": filtradas[activo] ? `${idLista}-${activo}` : void 0,
            "aria-autocomplete": "list",
            "aria-label": `${searchPlaceholder}: ${label}`,
            placeholder: searchPlaceholder,
            value: consulta,
            autoFocus: true,
            enterKeyHint: "done",
            onChange: (e) => {
              setConsulta(e.target.value);
              setActivo(0);
            },
            onKeyDown: tecla
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("ul", { className: telefono ? "hrl-combo__lista hrl-combo__lista--hoja" : "hrl-combo__lista", role: "listbox", id: idLista, "aria-label": label, ref: lista, children: [
        filtradas.length === 0 && /* @__PURE__ */ jsx("li", { className: "hrl-combo__vacio", children: empty }),
        filtradas.map((o, i) => {
          const cabecera = o.group && o.group !== grupoAnterior ? o.group : null;
          grupoAnterior = o.group ?? null;
          return [
            cabecera && /* @__PURE__ */ jsx("li", { className: "hrl-combo__grupo", role: "presentation", children: cabecera }, `g-${cabecera}`),
            /* @__PURE__ */ jsxs(
              "li",
              {
                id: `${idLista}-${i}`,
                "data-indice": i,
                role: "option",
                "aria-selected": o.value === value,
                className: ["hrl-combo__opcion", i === activo && "hrl-combo__opcion--activa", o.value === value && "hrl-combo__opcion--elegida"].filter(Boolean).join(" "),
                onPointerDown: (e) => e.preventDefault(),
                onClick: () => elegir(o),
                onMouseMove: () => i !== activo && setActivo(i),
                children: [
                  /* @__PURE__ */ jsxs("span", { className: "hrl-combo__texto", children: [
                    o.label,
                    o.hint && /* @__PURE__ */ jsx("span", { className: "hrl-combo__pista", children: o.hint })
                  ] }),
                  o.value === value && /* @__PURE__ */ jsx(Icon, { name: "sh-check", size: 16 })
                ]
              },
              o.value
            )
          ];
        })
      ] }),
      /* @__PURE__ */ jsx("p", { className: "hrl-oculto-visual", "aria-live": "polite", children: consulta ? `${filtradas.length} ${filtradas.length === 1 ? "opci\xF3n" : "opciones"}` : "" }),
      clearable && value != null && /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          className: "hrl-btn hrl-btn--enlace hrl-combo__quitar",
          onClick: () => {
            onChange?.(null);
            cerrar();
          },
          children: "Quitar la elecci\xF3n"
        }
      )
    ] })
  ] });
}
export {
  Combobox
};
//# sourceMappingURL=Combobox.js.map
