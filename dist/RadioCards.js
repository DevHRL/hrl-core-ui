import { jsx, jsxs } from "react/jsx-runtime";
import { useId, useRef } from "react";
import { Icon } from "./icons.js";
function RadioCards({
  label = "Opciones",
  options = [],
  value,
  onChange,
  columns = 2,
  required = false,
  disabled = false,
  error,
  hint
}) {
  const base = useId();
  const refs = useRef([]);
  const habilitadas = options.map((o, i) => o.disabled || disabled ? -1 : i).filter((i) => i >= 0);
  const indice = options.findIndex((o) => o.value === value);
  const tabulable = indice >= 0 ? indice : habilitadas[0];
  const mover = (paso) => {
    if (!habilitadas.length) return;
    const actual = habilitadas.indexOf(indice >= 0 ? indice : habilitadas[0]);
    const siguiente = habilitadas[(actual + paso + habilitadas.length) % habilitadas.length];
    onChange?.(options[siguiente].value);
    refs.current[siguiente]?.focus();
  };
  const describe = [error && `${base}-error`, hint && `${base}-pista`].filter(Boolean).join(" ") || void 0;
  return /* @__PURE__ */ jsxs("div", { className: `hrl-field${error ? " hrl-field--error" : ""}`, children: [
    /* @__PURE__ */ jsxs("span", { id: `${base}-etiqueta`, className: "hrl-field__label", children: [
      label,
      required && /* @__PURE__ */ jsx("span", { className: "hrl-field__req", children: "*" })
    ] }),
    /* @__PURE__ */ jsx(
      "div",
      {
        role: "radiogroup",
        "aria-labelledby": `${base}-etiqueta`,
        "aria-describedby": describe,
        "aria-required": required || void 0,
        "aria-invalid": error ? true : void 0,
        className: "hrl-radiocards",
        style: { "--columnas": columns },
        onKeyDown: (e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowDown") {
            e.preventDefault();
            mover(1);
          }
          if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
            e.preventDefault();
            mover(-1);
          }
        },
        children: options.map((o, i) => {
          const elegida = i === indice;
          const inactiva = o.disabled || disabled;
          return /* @__PURE__ */ jsxs(
            "button",
            {
              ref: (el) => {
                refs.current[i] = el;
              },
              type: "button",
              role: "radio",
              "aria-checked": elegida,
              "aria-describedby": o.description ? `${base}-desc-${i}` : void 0,
              tabIndex: i === tabulable ? 0 : -1,
              disabled: inactiva,
              className: `hrl-radiocard${elegida ? " hrl-radiocard--on" : ""}`,
              onClick: () => onChange?.(o.value),
              children: [
                o.icon && /* @__PURE__ */ jsx("span", { className: "hrl-radiocard__icono", "aria-hidden": "true", children: /* @__PURE__ */ jsx(Icon, { name: o.icon, size: 18 }) }),
                /* @__PURE__ */ jsxs("span", { className: "hrl-radiocard__texto", children: [
                  /* @__PURE__ */ jsx("span", { className: "hrl-radiocard__titulo", children: o.label }),
                  o.description && /* @__PURE__ */ jsx("span", { className: "hrl-radiocard__desc", id: `${base}-desc-${i}`, children: o.description })
                ] }),
                /* @__PURE__ */ jsx("span", { className: "hrl-radiocard__marca", "aria-hidden": "true" })
              ]
            },
            String(o.value)
          );
        })
      }
    ),
    error && /* @__PURE__ */ jsxs("span", { className: "hrl-field__error", id: `${base}-error`, children: [
      /* @__PURE__ */ jsx(Icon, { name: "sh-crit", size: 15 }),
      error
    ] }),
    hint && /* @__PURE__ */ jsx("span", { className: "hrl-field__hint", id: `${base}-pista`, children: hint })
  ] });
}
export {
  RadioCards
};
//# sourceMappingURL=RadioCards.js.map
