import { jsx, jsxs } from "react/jsx-runtime";
import { useId } from "react";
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
  onClick,
  "aria-describedby": describedBy,
  ...rest
}) {
  const idMotivo = useId();
  const bloqueado = Boolean(blockedReason) && !disabled && !loading;
  const boton = /* @__PURE__ */ jsxs(
    "button",
    {
      type,
      className: clase({ tone, size, className: [className, bloqueado && "hrl-btn--bloqueado"].filter(Boolean).join(" ") || void 0 }),
      disabled: disabled || loading,
      "aria-busy": loading || void 0,
      "aria-disabled": bloqueado || void 0,
      "aria-describedby": [describedBy, bloqueado && idMotivo].filter(Boolean).join(" ") || void 0,
      onClick: bloqueado ? (e) => e.preventDefault() : onClick,
      ...rest,
      children: [
        icon && /* @__PURE__ */ jsx(Icon, { name: icon, size: size === "sm" ? 15 : 16 }),
        loading ? loadingText : children
      ]
    }
  );
  if (!bloqueado) return boton;
  return /* @__PURE__ */ jsxs(Tooltip, { body: blockedReason, focusable: false, children: [
    boton,
    /* @__PURE__ */ jsx("span", { id: idMotivo, className: "hrl-oculto-visual", children: blockedReason })
  ] });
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
