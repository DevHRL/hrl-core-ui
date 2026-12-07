import { jsx, jsxs } from "react/jsx-runtime";
import { Icon } from "./icons.js";
const ESTADOS = {
  empty: { icono: "sh-none", color: "var(--subtle-foreground)" },
  partial: { icono: "sh-clock", color: "var(--warning-fg)" },
  ok: { icono: "sh-ok", color: "var(--success-text)" },
  error: { icono: "sh-crit", color: "var(--destructive-text)" },
  review: { icono: "sh-eye", color: "var(--info-text)" }
};
function Steps({ steps = [], active, onChange, label = "Pasos del formulario", summary }) {
  const lista = /* @__PURE__ */ jsx("div", { className: "hrl-pasos", role: "tablist", "aria-label": label, children: steps.map((paso, i) => {
    const marca = ESTADOS[paso.status] ?? ESTADOS.empty;
    const seleccionado = paso.key === active;
    return /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        role: "tab",
        "aria-selected": seleccionado,
        "aria-disabled": paso.disabled || void 0,
        disabled: paso.disabled,
        className: `hrl-paso${seleccionado ? " hrl-paso--on" : ""}`,
        onClick: () => onChange?.(paso.key),
        children: [
          /* @__PURE__ */ jsx("span", { className: "hrl-paso__num", "aria-hidden": "true", children: i + 1 }),
          /* @__PURE__ */ jsxs("span", { className: "hrl-paso__texto", children: [
            /* @__PURE__ */ jsx("span", { className: "hrl-paso__titulo", children: paso.title }),
            /* @__PURE__ */ jsxs("span", { className: "hrl-paso__nota", style: { color: marca.color }, children: [
              /* @__PURE__ */ jsx(Icon, { name: marca.icono, size: 14 }),
              paso.note
            ] })
          ] })
        ]
      },
      paso.key
    );
  }) });
  if (!summary) return lista;
  const indice = steps.findIndex((p) => p.key === active);
  const completos = steps.filter((p) => p.status === "ok").length;
  const resumen = summary === true ? `Paso ${indice + 1} de ${steps.length} \xB7 ${completos} ${completos === 1 ? "completo" : "completos"}` : summary;
  return /* @__PURE__ */ jsxs("div", { className: "hrl-pasos-marco", children: [
    /* @__PURE__ */ jsx("p", { className: "hrl-pasos__resumen", "aria-live": "polite", children: resumen }),
    lista
  ] });
}
export {
  Steps
};
//# sourceMappingURL=Steps.js.map
