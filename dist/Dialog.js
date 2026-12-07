import { jsx, jsxs } from "react/jsx-runtime";
import { useId, useRef } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./icons.js";
import { useExitAnimation } from "./useExitAnimation.js";
import { useModalLayer } from "./capas.js";
function Dialog({ title, subtitle, onClose, maxWidth = 960, size = "md", closeButton = true, children, footer, initialFocus }) {
  const { leaving, close } = useExitAnimation(onClose);
  const refCapa = useRef(null);
  const refPanel = useRef(null);
  const refCuerpo = useRef(null);
  const refPie = useRef(null);
  const idTitulo = useId();
  useModalLayer({ refCapa, refPanel, onEscape: close, initialFocus, destinos: [refCuerpo, refPie] });
  return createPortal(
    /* @__PURE__ */ jsx(
      "div",
      {
        ref: refCapa,
        className: `hrl-portal hrl-modal-overlay${size === "full" ? " hrl-modal-overlay--full" : ""}${leaving ? " hrl-modal-overlay--saliendo" : ""}`,
        onMouseDown: (e) => e.target === e.currentTarget && close(),
        children: /* @__PURE__ */ jsxs(
          "div",
          {
            ref: refPanel,
            tabIndex: -1,
            className: `hrl-modal${size === "full" ? " hrl-modal--full" : ""}${closeButton ? "" : " hrl-modal--sin-cerrar"}`,
            style: size === "full" ? void 0 : { maxWidth },
            role: "dialog",
            "aria-modal": "true",
            "aria-labelledby": idTitulo,
            children: [
              closeButton && /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-iconbtn hrl-modal__cerrar", onClick: close, "aria-label": "Cerrar", children: /* @__PURE__ */ jsx(Icon, { name: "sh-close", size: 18 }) }),
              /* @__PURE__ */ jsx("div", { className: "hrl-modal__head", children: /* @__PURE__ */ jsxs("div", { style: { minWidth: 0 }, children: [
                /* @__PURE__ */ jsx("h2", { id: idTitulo, className: "hrl-modal__title", children: title }),
                subtitle && /* @__PURE__ */ jsx("p", { className: "hrl-modal__subtitle", children: subtitle })
              ] }) }),
              /* @__PURE__ */ jsx("div", { ref: refCuerpo, className: "hrl-modal__body", children }),
              footer && /* @__PURE__ */ jsx("div", { ref: refPie, className: "hrl-modal__foot", children: footer })
            ]
          }
        )
      }
    ),
    document.body
  );
}
export {
  Dialog
};
//# sourceMappingURL=Dialog.js.map
