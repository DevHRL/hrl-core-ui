import { jsx, jsxs } from "react/jsx-runtime";
import { Icon } from "./icons.js";
function ProcessSteps({ steps = [], orientation = "horizontal", label = "Pasos del tr\xE1mite" }) {
  return /* @__PURE__ */ jsx("ol", { className: `hrl-proceso hrl-proceso--${orientation === "vertical" ? "vertical" : "horizontal"}`, "aria-label": label, children: steps.map((p, i) => /* @__PURE__ */ jsxs("li", { className: "hrl-proceso__paso", children: [
    /* @__PURE__ */ jsx("span", { className: "hrl-proceso__marca", "aria-hidden": "true", children: p.icon ? /* @__PURE__ */ jsx(Icon, { name: p.icon, size: 20 }) : i + 1 }),
    /* @__PURE__ */ jsxs("div", { className: "hrl-proceso__texto", children: [
      /* @__PURE__ */ jsxs("h3", { className: "hrl-proceso__titulo", children: [
        /* @__PURE__ */ jsx("span", { className: "hrl-oculto-visual", children: `Paso ${i + 1}: ` }),
        p.title
      ] }),
      p.description && /* @__PURE__ */ jsx("p", { className: "hrl-proceso__descripcion", children: p.description })
    ] })
  ] }, p.title)) });
}
export {
  ProcessSteps
};
//# sourceMappingURL=ProcessSteps.js.map
