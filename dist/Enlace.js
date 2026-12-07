import { jsx } from "react/jsx-runtime";
function Enlace({ as: Componente, href, children, ...resto }) {
  if (Componente) {
    return /* @__PURE__ */ jsx(Componente, { href, ...resto, children });
  }
  return /* @__PURE__ */ jsx("a", { href, ...resto, children });
}
export {
  Enlace
};
//# sourceMappingURL=Enlace.js.map
