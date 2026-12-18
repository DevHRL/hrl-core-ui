import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useId, useRef, useState } from "react";
import { variants } from "./variants.js";
import { Icon } from "./icons.js";
import { Tooltip } from "./Tooltip.js";
import { aliasObsoleto, PROP_ALIASES } from "./deprecated.js";
const clase = variants(
  "hrl-btn",
  {
    tone: {
      cta: "hrl-btn--cta",
      blue: "hrl-btn--blue",
      ghost: "hrl-btn--ghost",
      danger: "hrl-btn--peligro",
      plain: "",
      link: "hrl-btn--enlace"
    },
    size: { md: "", sm: "hrl-btn--mini" }
  },
  { tone: "cta", size: "md" }
);
function Button({
  tone = "cta",
  size = "md",
  icon,
  loading = false,
  loadingText = "Procesando\u2026",
  disabled,
  className,
  children,
  type = "button",
  blockedReason,
  holdToConfirm,
  onClick,
  "aria-describedby": describedBy,
  ...rest
}) {
  const idMotivo = useId();
  const bloqueado = Boolean(blockedReason) && !disabled && !loading;
  const sostener = useSostener(holdToConfirm && !bloqueado && !disabled && !loading ? holdToConfirm : null, onClick);
  const boton = /* @__PURE__ */ jsxs(
    "button",
    {
      type,
      className: clase({
        tone,
        size,
        className: [className, bloqueado && "hrl-btn--bloqueado", sostener && "hrl-btn--sostener", sostener?.activo && "hrl-btn--sosteniendo"].filter(Boolean).join(" ") || void 0
      }),
      disabled: disabled || loading,
      "aria-busy": loading || void 0,
      "aria-disabled": bloqueado || void 0,
      "aria-describedby": [describedBy, (bloqueado || sostener) && idMotivo].filter(Boolean).join(" ") || void 0,
      onClick: bloqueado || sostener ? (e) => e.preventDefault() : onClick,
      ...rest,
      ...sostener ? sostener.eventos : {},
      style: sostener ? { ...rest.style, "--hrl-sostener-ms": `${sostener.ms}ms` } : rest.style,
      children: [
        icon && /* @__PURE__ */ jsx(Icon, { name: icon, size: size === "sm" ? 15 : 16 }),
        loading ? loadingText : children
      ]
    }
  );
  if (sostener) {
    return /* @__PURE__ */ jsxs("span", { className: "hrl-sostener", children: [
      boton,
      /* @__PURE__ */ jsx("span", { id: idMotivo, className: "hrl-oculto-visual", children: "Mantener pulsado para confirmar." }),
      sostener.pista && /* @__PURE__ */ jsx("span", { className: "hrl-sostener__pista", role: "status", children: "Mantenga pulsado para confirmar" })
    ] });
  }
  if (!bloqueado) return boton;
  return /* @__PURE__ */ jsxs(Tooltip, { body: blockedReason, focusable: false, children: [
    boton,
    /* @__PURE__ */ jsx("span", { id: idMotivo, className: "hrl-oculto-visual", children: blockedReason })
  ] });
}
const SOSTENER_MS = 1200;
const PISTA_MS = 1800;
function useSostener(pedido, onClick) {
  const ms = pedido === true ? SOSTENER_MS : Number(pedido) || 0;
  const [activo, setActivo] = useState(false);
  const [pista, setPista] = useState(false);
  const reloj = useRef(null);
  const relojPista = useRef(null);
  const accion = useRef(onClick);
  accion.current = onClick;
  useEffect(() => () => {
    clearTimeout(reloj.current);
    clearTimeout(relojPista.current);
  }, []);
  if (!ms) return null;
  const empezar = () => {
    if (reloj.current) return;
    clearTimeout(relojPista.current);
    setPista(false);
    setActivo(true);
    reloj.current = setTimeout(() => {
      reloj.current = null;
      setActivo(false);
      accion.current?.();
    }, ms);
  };
  const soltar = () => {
    if (!reloj.current) return;
    clearTimeout(reloj.current);
    reloj.current = null;
    setActivo(false);
    setPista(true);
    relojPista.current = setTimeout(() => setPista(false), PISTA_MS);
  };
  return {
    ms,
    activo,
    pista,
    eventos: {
      onPointerDown: (e) => {
        if (e.button !== 0) return;
        try {
          e.currentTarget.setPointerCapture?.(e.pointerId);
        } catch {
        }
        empezar();
      },
      onPointerUp: soltar,
      onPointerCancel: soltar,
      onLostPointerCapture: soltar,
      /* Mantener el dedo abre el menú contextual del teléfono: aquí no. */
      onContextMenu: (e) => e.preventDefault(),
      onKeyDown: (e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          empezar();
        }
      },
      onKeyUp: (e) => {
        if (e.key === " " || e.key === "Enter") soltar();
      },
      onBlur: soltar
    }
  };
}
const TONE_ALIASES = PROP_ALIASES.IconButton.tone;
function IconButton({ icon, "aria-label": label, tone: tonoPedido = "plain", className, ...rest }) {
  const tone = aliasObsoleto(TONE_ALIASES, tonoPedido, "IconButton");
  if (!label && import.meta.env?.DEV) {
    console.warn("IconButton sin aria-label: un bot\xF3n sin texto necesita nombre accesible.");
  }
  return /* @__PURE__ */ jsx(
    "button",
    {
      type: "button",
      className: `hrl-iconbtn${tone === "action" ? " hrl-accion" : ""}${className ? ` ${className}` : ""}`,
      "aria-label": label,
      ...rest,
      children: /* @__PURE__ */ jsx(Icon, { name: icon, size: 18 })
    }
  );
}
export {
  Button,
  IconButton
};
//# sourceMappingURL=Button.js.map
