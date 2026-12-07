import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { toneVars } from "./tones.js";
const TAMANOS = ["sm", "md", "lg"];
function iniciales(nombre) {
  const palabras = String(nombre ?? "").replace(/[^\p{L}\s]/gu, " ").split(/\s+/).filter(Boolean);
  return palabras.slice(0, 2).map((p) => p[0]).join("").toUpperCase() || "?";
}
function Avatar({ name, size = "md", tone = "none", label, src }) {
  const [fallo, setFallo] = useState(null);
  const [cargada, setCargada] = useState(null);
  const conFoto = Boolean(src) && fallo !== src;
  return /* @__PURE__ */ jsxs(
    "span",
    {
      className: `hrl-avatar hrl-avatar--${TAMANOS.includes(size) ? size : "md"}`,
      style: toneVars(tone),
      role: label ? "img" : void 0,
      "aria-label": label,
      "aria-hidden": label ? void 0 : true,
      children: [
        iniciales(name),
        conFoto && /* @__PURE__ */ jsx(
          "img",
          {
            className: `hrl-avatar__foto${cargada === src ? " hrl-avatar__foto--lista" : ""}`,
            src,
            alt: "",
            onLoad: () => setCargada(src),
            onError: () => setFallo(src)
          }
        )
      ]
    }
  );
}
export {
  Avatar
};
//# sourceMappingURL=Avatar.js.map
