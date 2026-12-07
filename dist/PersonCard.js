import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { cx } from "./variants.js";
function initialsOf(nombre = "") {
  const partes = nombre.replace(/^(dr|dra|lic|mg|ing)\.?\s+/i, "").trim().split(/\s+/).filter(Boolean);
  return ((partes[0]?.[0] ?? "") + (partes.length > 1 ? partes[partes.length - 1][0] : "")).toUpperCase();
}
function PersonCard({ name, role, photo, description, meta, headingLevel = 3, className }) {
  const [sinFoto, setSinFoto] = useState(!photo);
  const Titulo = `h${Math.min(Math.max(headingLevel, 2), 6)}`;
  return /* @__PURE__ */ jsxs("article", { className: cx("hrl-persona", className), children: [
    /* @__PURE__ */ jsx("div", { className: "hrl-persona__foto", children: sinFoto ? /* @__PURE__ */ jsx("span", { className: "hrl-persona__iniciales", "aria-hidden": "true", children: initialsOf(name) }) : /* @__PURE__ */ jsx("img", { src: photo, alt: "", loading: "lazy", decoding: "async", onError: () => setSinFoto(true) }) }),
    /* @__PURE__ */ jsxs("div", { className: "hrl-persona__texto", children: [
      /* @__PURE__ */ jsx(Titulo, { className: "hrl-persona__nombre", children: name }),
      role && /* @__PURE__ */ jsx("p", { className: "hrl-persona__cargo", children: role }),
      description && /* @__PURE__ */ jsx("p", { className: "hrl-persona__descripcion", children: description }),
      meta && /* @__PURE__ */ jsx("div", { className: "hrl-persona__meta", children: meta })
    ] })
  ] });
}
export {
  PersonCard,
  initialsOf
};
//# sourceMappingURL=PersonCard.js.map
