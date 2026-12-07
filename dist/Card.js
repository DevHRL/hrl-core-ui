import { jsx, jsxs } from "react/jsx-runtime";
import { Icon } from "./icons.js";
import { Enlace } from "./Enlace.js";
function Card({
  title = "Secci\xF3n",
  subtitle,
  total,
  accent,
  meta,
  actions,
  flush = false,
  wide = false,
  headingLevel = 2,
  href,
  onOpen,
  linkComponent,
  children
}) {
  const abre = Boolean(href || onOpen);
  const Titulo = `h${Math.min(6, Math.max(2, Number(headingLevel) || 2))}`;
  const clases = ["hrl-section", flush && "hrl-section--flush", wide && "hrl-section--ancha"].filter(Boolean).join(" ");
  return /* @__PURE__ */ jsxs("section", { className: clases, style: accent ? { "--accent": accent } : void 0, children: [
    /* @__PURE__ */ jsxs("div", { className: "hrl-section__head", children: [
      /* @__PURE__ */ jsxs("div", { className: "hrl-section__textos", children: [
        /* @__PURE__ */ jsxs(Titulo, { className: "hrl-section__title", children: [
          href ? /* @__PURE__ */ jsx(Enlace, { as: linkComponent, href, className: "hrl-section__abrir", onClick: onOpen, children: title }) : onOpen ? /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-section__abrir", onClick: onOpen, children: title }) : title,
          total && /* @__PURE__ */ jsxs("span", { className: "hrl-section__total", children: [
            " \xB7 ",
            total
          ] })
        ] }),
        subtitle && /* @__PURE__ */ jsx("p", { className: "hrl-section__subtitle", children: subtitle })
      ] }),
      meta && /* @__PURE__ */ jsx("div", { className: "hrl-section__meta", children: meta }),
      actions && /* @__PURE__ */ jsx("div", { className: "hrl-section__acciones", children: actions }),
      abre && /* @__PURE__ */ jsx(
        "span",
        {
          className: "hrl-section__flecha",
          "aria-hidden": "true",
          onClick: (e) => e.currentTarget.parentElement.querySelector(".hrl-section__abrir")?.click(),
          children: /* @__PURE__ */ jsx(Icon, { name: "sh-arrow-right", size: 18 })
        }
      )
    ] }),
    children
  ] });
}
export {
  Card
};
//# sourceMappingURL=Card.js.map
