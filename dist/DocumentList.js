import { jsx, jsxs } from "react/jsx-runtime";
import { Icon } from "./icons.js";
function DocumentList({ items = [], label = "Documentos", empty = "Todav\xEDa no hay documentos publicados." }) {
  if (!items.length) return /* @__PURE__ */ jsx("p", { className: "hrl-documentos__vacio", children: empty });
  return /* @__PURE__ */ jsx("ul", { className: "hrl-documentos", "aria-label": label, children: items.map((d) => {
    const datos = [d.format, d.size, d.updated].filter(Boolean).join(" \xB7 ");
    return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("a", { className: "hrl-documentos__fila", href: d.href, download: d.download === true ? "" : d.download || void 0, children: [
      /* @__PURE__ */ jsx("span", { className: "hrl-documentos__icono", "aria-hidden": "true", children: /* @__PURE__ */ jsx(Icon, { name: "sh-doc", size: 20 }) }),
      /* @__PURE__ */ jsxs("span", { className: "hrl-documentos__texto", children: [
        /* @__PURE__ */ jsx("span", { className: "hrl-documentos__titulo", children: d.title }),
        d.description && /* @__PURE__ */ jsx("span", { className: "hrl-documentos__descripcion", children: d.description }),
        datos && /* @__PURE__ */ jsx("span", { className: "hrl-documentos__datos", children: datos })
      ] }),
      /* @__PURE__ */ jsx("span", { className: "hrl-documentos__accion", "aria-hidden": "true", children: /* @__PURE__ */ jsx(Icon, { name: "sh-export", size: 18 }) })
    ] }) }, d.href);
  }) });
}
export {
  DocumentList
};
//# sourceMappingURL=DocumentList.js.map
