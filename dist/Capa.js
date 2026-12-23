import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./icons.js";
import { anchoVisible } from "./viewport.js";
import { useExitAnimation } from "./useExitAnimation.js";
import { useBackClose } from "./useBackClose.js";
const MARGEN = 8;
const HUECO = 6;
const CONSULTA_TELEFONO = "(max-width: 599px), (pointer: coarse) and (max-width: 899px)";
function useEsTelefono() {
  const [es, setEs] = useState(() => typeof window !== "undefined" && Boolean(window.matchMedia?.(CONSULTA_TELEFONO).matches));
  useEffect(() => {
    const mq = window.matchMedia?.(CONSULTA_TELEFONO);
    if (!mq) return void 0;
    const cambiar = () => setEs(mq.matches);
    cambiar();
    mq.addEventListener?.("change", cambiar);
    return () => mq.removeEventListener?.("change", cambiar);
  }, []);
  return es;
}
function Capa({ ancla, onClose, titulo, role = "dialog", id, className, anchoMinimo = "ancla", redibujo, children, ...rest }) {
  const telefono = useEsTelefono();
  const caja = useRef(null);
  const [lugar, setLugar] = useState(null);
  const { leaving, close } = useExitAnimation(onClose);
  useBackClose(true, close);
  const cerrar = useRef(close);
  cerrar.current = close;
  useLayoutEffect(() => {
    if (telefono) return;
    const el = caja.current;
    const a = ancla?.current?.getBoundingClientRect();
    if (!el || !a) return;
    const alto = el.offsetHeight;
    const ancho = Math.max(el.offsetWidth, anchoMinimo === "ancla" ? a.width : 0);
    const abajo = window.innerHeight - a.bottom - HUECO - MARGEN;
    const arriba = a.top - HUECO - MARGEN;
    const haciaAbajo = alto <= abajo || abajo >= arriba;
    setLugar({
      top: haciaAbajo ? a.bottom + HUECO : Math.max(MARGEN, a.top - HUECO - alto),
      left: Math.min(Math.max(a.left, MARGEN), Math.max(anchoVisible() - ancho - MARGEN, MARGEN)),
      minWidth: anchoMinimo === "ancla" ? a.width : void 0,
      maxHeight: Math.max(haciaAbajo ? abajo : arriba, 160)
    });
  }, [telefono, ancla, anchoMinimo, redibujo]);
  useEffect(() => {
    const tecla = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        cerrar.current();
      }
    };
    const fuera = (e) => {
      if (caja.current?.contains(e.target) || ancla?.current?.contains(e.target)) return;
      cerrar.current();
    };
    window.addEventListener("keydown", tecla, true);
    window.addEventListener("pointerdown", fuera);
    return () => {
      window.removeEventListener("keydown", tecla, true);
      window.removeEventListener("pointerdown", fuera);
    };
  }, [ancla]);
  if (telefono) {
    return createPortal(
      /* @__PURE__ */ jsx("div", { className: `hrl-portal hrl-hoja-velo${leaving ? " hrl-hoja-velo--saliendo" : ""}`, children: /* @__PURE__ */ jsxs("div", { ref: caja, id, role, "aria-modal": role === "dialog" ? "true" : void 0, "aria-label": titulo, className: ["hrl-hoja", leaving && "hrl-hoja--saliendo", className].filter(Boolean).join(" "), ...rest, children: [
        /* @__PURE__ */ jsxs("div", { className: "hrl-hoja__cabecera", children: [
          /* @__PURE__ */ jsx("strong", { className: "hrl-hoja__titulo", children: titulo }),
          /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-iconbtn", onClick: close, "aria-label": "Cerrar", children: /* @__PURE__ */ jsx(Icon, { name: "sh-close", size: 18 }) })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "hrl-hoja__cuerpo", children })
      ] }) }),
      document.body
    );
  }
  return createPortal(
    /* @__PURE__ */ jsx(
      "div",
      {
        ref: caja,
        id,
        role,
        "aria-label": titulo,
        className: ["hrl-portal hrl-capa", leaving && "hrl-capa--saliendo", className].filter(Boolean).join(" "),
        style: lugar ? { top: lugar.top, left: lugar.left, minWidth: lugar.minWidth, maxHeight: lugar.maxHeight } : { top: 0, left: 0, visibility: "hidden" },
        ...rest,
        children
      }
    ),
    document.body
  );
}
export {
  Capa,
  useEsTelefono
};
//# sourceMappingURL=Capa.js.map
