import { jsx, jsxs } from "react/jsx-runtime";
import { Icon } from "./icons.js";
function BulkBar({ count = 0, onClear, label = (n) => `${n} ${n === 1 ? "fila elegida" : "filas elegidas"}`, children }) {
  if (!count) return null;
  return /* @__PURE__ */ jsxs("div", { className: "hrl-portal hrl-lote", role: "region", "aria-label": "Acciones sobre lo elegido", children: [
    /* @__PURE__ */ jsx("span", { className: "hrl-lote__cuenta", "aria-live": "polite", children: label(count) }),
    /* @__PURE__ */ jsx("div", { className: "hrl-lote__acciones", children }),
    onClear && /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-iconbtn hrl-lote__quitar", onClick: onClear, "aria-label": "Quitar la selecci\xF3n", children: /* @__PURE__ */ jsx(Icon, { name: "sh-close", size: 18 }) })
  ] });
}
export {
  BulkBar
};
//# sourceMappingURL=BulkBar.js.map
