import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { Tooltip } from "./Tooltip.js";
import { Icon } from "./icons.js";
const NATIVOS = ["date", "time", "month"];
function Input({
  label = "Campo",
  kind = "text",
  placeholder = "",
  required = false,
  searchIcon = false,
  hint,
  info,
  error,
  options = [],
  /* Alternativa a `options` cuando el desplegable necesita encabezados:
     [{ label, options: [{ value, label }] }]. Sin esto, un panel que
     necesita <optgroup> termina escribiendo el <select> a mano. */
  groups,
  value,
  onChange,
  autoComplete,
  /* Enfoca el campo al montarse: la primera casilla de un ingreso. */
  autoFocus = false,
  disabled = false,
  /* Dentro de una tabla el nombre del campo ya lo da la cabecera de la
     columna. La etiqueta sigue existiendo para los lectores de pantalla. */
  labelHidden = false,
  /* kind="textarea" (2.2.0): texto de varias líneas. `rows` es el alto
     inicial; con `maxLength` se ve un contador; con `autoGrow`, el campo
     crece con lo escrito en vez de mostrar su propia barra. */
  rows = 3,
  maxLength,
  autoGrow = false
}) {
  const esSelect = kind === "select";
  const esArea = kind === "textarea";
  const refArea = useRef(null);
  const base = useId();
  const idEtiqueta = `${base}-etiqueta`;
  const idError = error ? `${base}-error` : void 0;
  const idPista = hint ? `${base}-pista` : void 0;
  const idContador = esArea && maxLength ? `${base}-contador` : void 0;
  const describe = [idError, idPista, idContador].filter(Boolean).join(" ") || void 0;
  useLayoutEffect(() => {
    const area = refArea.current;
    if (!esArea || !autoGrow || !area) return;
    area.style.height = "auto";
    area.style.height = `${area.scrollHeight}px`;
  }, [esArea, autoGrow, value]);
  const [verClave, setVerClave] = useState(false);
  const etiquetaVisible = /* @__PURE__ */ jsxs(Fragment, { children: [
    label,
    required && /* @__PURE__ */ jsx("span", { className: "hrl-field__req", children: "*" }),
    info && /* @__PURE__ */ jsx(Icon, { name: "sh-info", size: 14, style: { color: "var(--subtle-foreground)", flex: "0 0 auto" } })
  ] });
  return /* @__PURE__ */ jsxs("label", { className: `hrl-field${error ? " hrl-field--error" : ""}`, children: [
    info ? /* @__PURE__ */ jsx(Tooltip, { title: label, body: info, as: "span", children: /* @__PURE__ */ jsx("span", { id: idEtiqueta, className: "hrl-field__label", style: { cursor: "help" }, children: etiquetaVisible }) }) : /* @__PURE__ */ jsx("span", { id: idEtiqueta, className: labelHidden ? "hrl-oculto-visual" : "hrl-field__label", children: etiquetaVisible }),
    esArea ? /* @__PURE__ */ jsx("span", { className: "hrl-field__wrap hrl-field__wrap--area", children: /* @__PURE__ */ jsx(
      "textarea",
      {
        ref: refArea,
        className: "hrl-field__input hrl-field__area",
        rows,
        maxLength,
        disabled,
        placeholder,
        value,
        onChange,
        autoComplete,
        autoFocus,
        "aria-invalid": error ? true : void 0,
        "aria-describedby": describe,
        style: autoGrow ? { resize: "none", overflow: "hidden" } : void 0
      }
    ) }) : esSelect ? /* @__PURE__ */ jsxs(
      "select",
      {
        className: "hrl-field__control",
        value,
        onChange,
        disabled,
        "aria-invalid": error ? true : void 0,
        "aria-describedby": describe,
        children: [
          options.map((o) => {
            const value2 = typeof o === "string" ? o : o.value;
            const label2 = typeof o === "string" ? o : o.label;
            return /* @__PURE__ */ jsx("option", { value: value2, children: label2 }, value2);
          }),
          groups?.map((g) => /* @__PURE__ */ jsx("optgroup", { label: g.label, children: g.options.map((o) => /* @__PURE__ */ jsx("option", { value: o.value, children: o.label }, o.value)) }, g.label))
        ]
      }
    ) : /* @__PURE__ */ jsxs("span", { className: "hrl-field__wrap", children: [
      searchIcon && /* @__PURE__ */ jsx(Icon, { name: "sh-search", size: 17, style: { color: "var(--subtle-foreground)", flex: "0 0 auto" } }),
      /* @__PURE__ */ jsx(
        "input",
        {
          className: "hrl-field__input",
          type: NATIVOS.includes(kind) ? kind : kind === "password" && !verClave ? "password" : "text",
          inputMode: kind === "number" ? "decimal" : void 0,
          style: kind === "number" ? { textAlign: "right" } : void 0,
          disabled,
          placeholder,
          value,
          onChange,
          autoComplete,
          autoFocus,
          "aria-labelledby": kind === "password" ? idEtiqueta : void 0,
          "aria-invalid": error ? true : void 0,
          "aria-describedby": describe
        }
      ),
      kind === "password" && /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          className: "hrl-field__ver",
          onClick: () => setVerClave((v) => !v),
          "aria-label": verClave ? "Ocultar la contrase\xF1a" : "Mostrar la contrase\xF1a",
          "aria-pressed": verClave,
          disabled,
          children: /* @__PURE__ */ jsx(Icon, { name: verClave ? "sh-eye-off" : "sh-eye", size: 18 })
        }
      )
    ] }),
    error && /* @__PURE__ */ jsxs("span", { className: "hrl-field__error", id: idError, children: [
      /* @__PURE__ */ jsx(Icon, { name: "sh-crit", size: 15 }),
      error
    ] }),
    hint && /* @__PURE__ */ jsx("span", { className: "hrl-field__hint", id: idPista, children: hint }),
    idContador && /* @__PURE__ */ jsx("span", { className: "hrl-field__hint hrl-field__contador", id: idContador, children: `${String(value ?? "").length} / ${maxLength}` })
  ] });
}
export {
  Input
};
//# sourceMappingURL=Input.js.map
