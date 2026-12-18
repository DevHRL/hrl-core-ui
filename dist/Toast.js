import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useExitAnimation, EXIT_MS } from "./useExitAnimation.js";
import { Icon } from "./icons.js";
function Toast(props) {
  if (!props.message) return null;
  return createPortal(/* @__PURE__ */ jsx(Aviso, { ...props }), document.body);
}
function Aviso({ message, onClose, duration = 3600, action, apilado = false }) {
  const { leaving, close } = useExitAnimation(onClose);
  const [encima, setEncima] = useState(false);
  const [foco, setFoco] = useState(false);
  const pausado = encima || foco;
  const restante = useRef(duration);
  useEffect(() => {
    restante.current = duration;
  }, [message, duration]);
  useEffect(() => {
    if (!message || pausado) return void 0;
    const inicio = Date.now();
    const t = setTimeout(close, Math.max(0, restante.current - EXIT_MS));
    return () => {
      clearTimeout(t);
      restante.current = Math.max(0, restante.current - (Date.now() - inicio));
    };
  }, [message, pausado, close]);
  useEffect(() => {
    if (message) return;
    setEncima(false);
    setFoco(false);
  }, [message]);
  if (!message) return null;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: `${apilado ? "hrl-toast hrl-toast--apilado" : "hrl-portal hrl-toast"}${leaving ? " hrl-toast--saliendo" : ""}`,
      role: "status",
      onMouseEnter: () => setEncima(true),
      onMouseLeave: () => setEncima(false),
      onFocus: () => setFoco(true),
      onBlur: (e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFoco(false);
      },
      onKeyDown: (e) => {
        if (e.key === "Escape") close();
      },
      children: [
        /* @__PURE__ */ jsx(Icon, { name: "sh-ok", size: 18, style: { color: "var(--toast-icono)", flex: "0 0 auto" } }),
        /* @__PURE__ */ jsx("span", { className: "hrl-toast__texto", children: message }),
        action && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: "hrl-toast__accion",
            onClick: () => {
              action.onClick?.();
              close();
            },
            children: action.label
          }
        ),
        /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-toast__cerrar", onClick: close, "aria-label": "Cerrar el aviso", children: /* @__PURE__ */ jsx(Icon, { name: "sh-close", size: 16 }) })
      ]
    }
  );
}
function ToastStack({ toasts = [], onDismiss, max = 3 }) {
  const visibles = toasts.slice(-max);
  if (!visibles.length) return null;
  return createPortal(
    /* @__PURE__ */ jsx("div", { className: "hrl-portal hrl-toasts", role: "region", "aria-label": "Avisos", children: visibles.map((t) => /* @__PURE__ */ jsx(Aviso, { message: t.message, action: t.action, duration: t.duration, onClose: () => onDismiss?.(t.id), apilado: true }, t.id)) }),
    document.body
  );
}
export {
  Toast,
  ToastStack
};
//# sourceMappingURL=Toast.js.map
