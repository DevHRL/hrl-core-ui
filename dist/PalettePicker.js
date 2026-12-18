import { jsx, jsxs } from "react/jsx-runtime";
import { useRef } from "react";
import { PALETTES } from "./palettes.js";
import { Icon } from "./icons.js";
function PalettePicker({ label = "Paleta de colores", options = PALETTES, value, onChange }) {
  const refs = useRef([]);
  const indice = Math.max(0, options.findIndex((o) => o.value === value));
  const mover = (paso) => {
    const siguiente = (indice + paso + options.length) % options.length;
    onChange?.(options[siguiente].value);
    refs.current[siguiente]?.focus();
  };
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: "radiogroup",
      "aria-label": label,
      className: "hrl-paletas",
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
        return /* @__PURE__ */ jsxs(
          "button",
          {
            ref: (el) => {
              refs.current[i] = el;
            },
            type: "button",
            role: "radio",
            "aria-checked": elegida,
            "aria-label": o.description ? `${o.label}: ${o.description}` : o.label,
            tabIndex: elegida ? 0 : -1,
            className: "hrl-paletas__opcion",
            onClick: () => onChange?.(o.value),
            children: [
              /* @__PURE__ */ jsx("span", { className: "hrl-paletas__muestra", "aria-hidden": "true", children: o.swatch.map((color) => /* @__PURE__ */ jsx("span", { style: { background: color } }, color)) }),
              /* @__PURE__ */ jsxs("span", { className: "hrl-paletas__nombre", children: [
                o.label,
                elegida && /* @__PURE__ */ jsx(Icon, { name: "sh-ok", size: 16 })
              ] })
            ]
          },
          o.value
        );
      })
    }
  );
}
export {
  PalettePicker
};
//# sourceMappingURL=PalettePicker.js.map
