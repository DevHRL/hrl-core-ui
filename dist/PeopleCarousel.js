import { jsx, jsxs } from "react/jsx-runtime";
import { Children, useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "./icons.js";
function PeopleCarousel({ label, perView = 4, children }) {
  const pista = useRef(null);
  const [bordes, setBordes] = useState({ inicio: true, fin: true });
  const tarjetas = Children.toArray(children);
  const medir = useCallback(() => {
    const el = pista.current;
    if (!el) return;
    setBordes({ inicio: el.scrollLeft <= 2, fin: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  }, []);
  useEffect(() => {
    const el = pista.current;
    if (!el) return void 0;
    medir();
    el.addEventListener("scroll", medir, { passive: true });
    const observador = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(medir);
    observador?.observe(el);
    return () => {
      el.removeEventListener("scroll", medir);
      observador?.disconnect();
    };
  }, [medir, tarjetas.length]);
  const mover = (sentido) => {
    const el = pista.current;
    if (!el) return;
    const suave = !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: sentido * el.clientWidth * 0.9, behavior: suave ? "smooth" : "auto" });
  };
  const desliza = !(bordes.inicio && bordes.fin);
  return /* @__PURE__ */ jsxs("section", { className: "hrl-carrusel", "aria-roledescription": "carrusel", "aria-label": label, style: { "--hrl-carrusel-por-vista": perView }, children: [
    /* @__PURE__ */ jsx("div", { ref: pista, className: "hrl-carrusel__pista", tabIndex: desliza ? 0 : void 0, children: tarjetas.map((t, i) => /* @__PURE__ */ jsx(
      "div",
      {
        className: "hrl-carrusel__elemento",
        role: "group",
        "aria-roledescription": "elemento",
        "aria-label": `${i + 1} de ${tarjetas.length}`,
        children: t
      },
      t.key ?? i
    )) }),
    desliza && /* @__PURE__ */ jsxs("div", { className: "hrl-carrusel__controles", children: [
      /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-iconbtn hrl-carrusel__boton", "aria-label": "Anteriores", disabled: bordes.inicio, onClick: () => mover(-1), children: /* @__PURE__ */ jsx(Icon, { name: "sh-chevron", size: 18, className: "hrl-carrusel__atras" }) }),
      /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-iconbtn hrl-carrusel__boton", "aria-label": "Siguientes", disabled: bordes.fin, onClick: () => mover(1), children: /* @__PURE__ */ jsx(Icon, { name: "sh-chevron", size: 18 }) })
    ] })
  ] });
}
export {
  PeopleCarousel
};
//# sourceMappingURL=PeopleCarousel.js.map
