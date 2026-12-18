import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useId, useRef } from "react";
import { Icon } from "./icons.js";
function ErrorSummary({ errors = [], title, autoFocus = true, focusKey }) {
  const caja = useRef(null);
  const idTitulo = useId();
  const hay = errors.length > 0;
  useEffect(() => {
    if (autoFocus && hay) caja.current?.focus();
  }, [autoFocus, hay, focusKey]);
  if (!errors.length) return null;
  const encabezado = title ?? (errors.length === 1 ? "Revisa este campo antes de continuar" : `Revisa estos ${errors.length} campos antes de continuar`);
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: caja,
      className: "hrl-error hrl-alerta hrl-resumen-errores",
      tabIndex: -1,
      role: autoFocus ? "group" : "alert",
      "aria-labelledby": idTitulo,
      children: [
        /* @__PURE__ */ jsx(Icon, { name: "sh-close", size: 18 }),
        /* @__PURE__ */ jsxs("div", { className: "hrl-alerta__cuerpo", children: [
          /* @__PURE__ */ jsx("strong", { id: idTitulo, className: "hrl-resumen-errores__titulo", children: encabezado }),
          /* @__PURE__ */ jsx("ul", { className: "hrl-resumen-errores__lista", children: errors.map((e) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-resumen-errores__enlace", onClick: () => focusField(e.id), children: e.label ? `${e.label}: ${e.message}` : e.message }) }, e.id)) })
        ] })
      ]
    }
  );
}
function focusField(id) {
  const campo = typeof document === "undefined" ? null : document.getElementById(id);
  if (!campo) return null;
  campo.scrollIntoView?.({ block: "center" });
  campo.focus({ preventScroll: true });
  return campo;
}
function focusFirstInvalid(raiz) {
  const ambito = raiz ?? (typeof document === "undefined" ? null : document);
  const campo = ambito?.querySelector('[aria-invalid="true"]');
  if (!campo) return null;
  campo.scrollIntoView?.({ block: "center" });
  campo.focus({ preventScroll: true });
  return campo;
}
export {
  ErrorSummary,
  focusField,
  focusFirstInvalid
};
//# sourceMappingURL=ErrorSummary.js.map
