import { jsx, jsxs } from "react/jsx-runtime";
import { useId, useRef } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./icons.js";
import { useExitAnimation } from "./useExitAnimation.js";
import { useModalLayer } from "./capas.js";
function Drawer({
  title,
  subtitle,
  onClose,
  actions,
  footer,
  width = 420,
  padded = true,
  initialFocus,
  children
}) {
  const { leaving, close } = useExitAnimation(onClose);
  const refCapa = useRef(null);
  const refPanel = useRef(null);
  const refCuerpo = useRef(null);
  const refPie = useRef(null);
  const idTitulo = useId();
  useModalLayer({ refCapa, refPanel, onEscape: close, initialFocus, destinos: [refCuerpo, refPie] });
  return createPortal(
    /* @__PURE__ */ jsxs("div", { ref: refCapa, className: "hrl-portal", children: [
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          tabIndex: -1,
          className: `hrl-overlay${leaving ? " hrl-overlay--saliendo" : ""}`,
          onClick: close,
          "aria-label": "Cerrar panel"
        }
      ),
      /* @__PURE__ */ jsxs(
        "aside",
        {
          ref: refPanel,
          tabIndex: -1,
          className: `hrl-drawer${leaving ? " hrl-drawer--saliendo" : ""}`,
          style: { width },
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": idTitulo,
          children: [
            /* @__PURE__ */ jsxs("div", { className: "hrl-drawer__head", children: [
              /* @__PURE__ */ jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [
                /* @__PURE__ */ jsx("h2", { id: idTitulo, children: title }),
                subtitle && /* @__PURE__ */ jsx("p", { className: "hrl-drawer__subtitle", children: subtitle })
              ] }),
              actions,
              /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-iconbtn", onClick: close, "aria-label": "Cerrar", children: /* @__PURE__ */ jsx(Icon, { name: "sh-close", size: 18 }) })
            ] }),
            /* @__PURE__ */ jsx("div", { ref: refCuerpo, className: `hrl-drawer__body${padded ? " hrl-drawer__body--relleno" : ""}`, children }),
            footer && /* @__PURE__ */ jsx("div", { ref: refPie, className: "hrl-drawer__foot hrl-drawer__foot--acciones", children: footer })
          ]
        }
      )
    ] }),
    document.body
  );
}
export {
  Drawer
};
//# sourceMappingURL=Drawer.js.map
