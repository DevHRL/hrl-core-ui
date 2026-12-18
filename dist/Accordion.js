import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "./icons.js";
function Panel({ id, idBoton, abierto, onEncontrado, children }) {
  const ref = useRef(null);
  const aviso = useRef(onEncontrado);
  aviso.current = onEncontrado;
  useEffect(() => {
    const el = ref.current;
    if (!el) return void 0;
    if (abierto) el.removeAttribute("hidden");
    else el.setAttribute("hidden", "until-found");
    const encontrado = () => aviso.current();
    el.addEventListener("beforematch", encontrado);
    return () => el.removeEventListener("beforematch", encontrado);
  }, [abierto]);
  return /* @__PURE__ */ jsx("div", { ref, id, role: "region", "aria-labelledby": idBoton, className: "hrl-acordeon__panel", hidden: abierto ? void 0 : true, children });
}
function Accordion({ items = [], multiple = true, defaultOpen = [], open, onOpenChange, headingLevel = 3 }) {
  const base = useId();
  const [propios, setPropios] = useState(defaultOpen);
  const abiertos = open ?? propios;
  const Titulo = `h${headingLevel}`;
  const alternar = (id) => {
    const ya = abiertos.includes(id);
    const nuevos = ya ? abiertos.filter((x) => x !== id) : multiple ? [...abiertos, id] : [id];
    if (open == null) setPropios(nuevos);
    onOpenChange?.(nuevos);
  };
  return /* @__PURE__ */ jsx("div", { className: "hrl-acordeon", children: items.map((it) => {
    const abierto = abiertos.includes(it.id);
    const idPanel = `${base}-${it.id}-panel`;
    const idBoton = `${base}-${it.id}-boton`;
    return /* @__PURE__ */ jsxs("div", { className: `hrl-acordeon__item${abierto ? " hrl-acordeon__item--abierto" : ""}`, children: [
      /* @__PURE__ */ jsx(Titulo, { className: "hrl-acordeon__titulo", children: /* @__PURE__ */ jsxs("button", { type: "button", id: idBoton, className: "hrl-acordeon__boton", "aria-expanded": abierto, "aria-controls": idPanel, onClick: () => alternar(it.id), children: [
        /* @__PURE__ */ jsx("span", { className: "hrl-acordeon__texto", children: it.title }),
        it.meta && /* @__PURE__ */ jsx("span", { className: "hrl-acordeon__meta", children: it.meta }),
        /* @__PURE__ */ jsx(Icon, { name: "sh-chevron-down", size: 18, className: "hrl-acordeon__flecha" })
      ] }) }),
      /* @__PURE__ */ jsx(Panel, { id: idPanel, idBoton, abierto, onEncontrado: () => alternar(it.id), children: it.content })
    ] }, it.id);
  }) });
}
export {
  Accordion
};
//# sourceMappingURL=Accordion.js.map
