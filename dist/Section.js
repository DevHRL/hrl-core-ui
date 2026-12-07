import { jsx, jsxs } from "react/jsx-runtime";
function Section({ id, eyebrow, title, description, actions, tone = "default", align = "start", children }) {
  const idTitulo = id ? `${id}-titulo` : void 0;
  return /* @__PURE__ */ jsx(
    "section",
    {
      id,
      className: `hrl-publico__seccion${tone === "band" ? " hrl-publico__seccion--franja" : ""}`,
      "aria-labelledby": title ? idTitulo : void 0,
      children: /* @__PURE__ */ jsxs("div", { className: "hrl-publico__contenedor", children: [
        (title || eyebrow || description || actions) && /* @__PURE__ */ jsxs("div", { className: `hrl-publico__encabezado${align === "center" ? " hrl-publico__encabezado--centro" : ""}`, children: [
          /* @__PURE__ */ jsxs("div", { className: "hrl-publico__encabezado-textos", children: [
            eyebrow && /* @__PURE__ */ jsx("p", { className: "hrl-publico__antetitulo", children: eyebrow }),
            title && /* @__PURE__ */ jsx("h2", { id: idTitulo, className: "hrl-publico__titulo", children: title }),
            description && /* @__PURE__ */ jsx("p", { className: "hrl-publico__descripcion", children: description })
          ] }),
          actions && /* @__PURE__ */ jsx("div", { className: "hrl-publico__encabezado-acciones", children: actions })
        ] }),
        children
      ] })
    }
  );
}
export {
  Section
};
//# sourceMappingURL=Section.js.map
