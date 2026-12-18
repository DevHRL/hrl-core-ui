import { jsx, jsxs } from "react/jsx-runtime";
function FilterChips({ label = "Filtros", options = [], value, onChange, multiple = false }) {
  const activo = (v) => multiple ? (value ?? []).includes(v) : value === v;
  const alternar = (v) => {
    if (!multiple) return onChange?.(v);
    const lista = value ?? [];
    return onChange?.(lista.includes(v) ? lista.filter((x) => x !== v) : [...lista, v]);
  };
  return /* @__PURE__ */ jsx("div", { className: "hrl-filtros-chips", role: "group", "aria-label": label, children: options.map((o) => /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      className: `hrl-chip${activo(o.value) ? " hrl-chip--activo" : ""}${o.count === 0 ? " hrl-chip--vacio" : ""}`,
      "aria-pressed": activo(o.value),
      onClick: () => alternar(o.value),
      children: [
        /* @__PURE__ */ jsx("span", { children: o.label }),
        o.count != null && /* @__PURE__ */ jsxs("span", { className: "hrl-chip__cuenta", children: [
          o.count.toLocaleString("es-PE"),
          /* @__PURE__ */ jsxs("span", { className: "hrl-oculto-visual", children: [
            " ",
            o.count === 1 ? "registro" : "registros"
          ] })
        ] })
      ]
    },
    o.value
  )) });
}
export {
  FilterChips
};
//# sourceMappingURL=FilterChips.js.map
