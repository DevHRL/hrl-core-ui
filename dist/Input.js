import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useId, useState } from "react";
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
  /* Lo que se comprobó y está bien (2.4.0): «Código disponible», «Las
     contraseñas coinciden». Un texto, no solo un color; `true` marca el borde
     sin texto. Si hay `error`, manda el error. */
  success,
  /* Se está comprobando lo escrito contra el servidor (2.5.0): «¿el usuario
     ya existe?». Gira un indicador dentro del campo y se anuncia; el texto,
     si es una cadena, reemplaza a «Comprobando…». */
  checking,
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
  /* Se lee y se puede copiar, pero no cambiar (2.4.0): un dato que ya quedó
     registrado. Se ve distinto de `disabled`, que dice «ahora no se puede». */
  readOnly = false,
  /* El id del control (2.4.0): lo que necesita ErrorSummary para llevar el
     foco al campo con el error. Sin él, uno propio. */
  id,
  /* Dentro de una tabla el nombre del campo ya lo da la cabecera de la
     columna. La etiqueta sigue existiendo para los lectores de pantalla. */
  labelHidden = false
}) {
  const esSelect = kind === "select";
  const base = useId();
  const idEtiqueta = `${base}-etiqueta`;
  const idControl = id ?? `${base}-control`;
  const idError = error ? `${base}-error` : void 0;
  const conExito = Boolean(success) && !error && !checking;
  const idComprobando = checking ? `${base}-comprobando` : void 0;
  const idExito = conExito && typeof success === "string" ? `${base}-exito` : void 0;
  const idPista = hint ? `${base}-pista` : void 0;
  const describe = [idError, idComprobando, idExito, idPista].filter(Boolean).join(" ") || void 0;
  const [verClave, setVerClave] = useState(false);
  const etiquetaVisible = /* @__PURE__ */ jsxs(Fragment, { children: [
    label,
    required && /* @__PURE__ */ jsx("span", { className: "hrl-field__req", children: "*" }),
    info && /* @__PURE__ */ jsx(Icon, { name: "sh-info", size: 14, style: { color: "var(--subtle-foreground)", flex: "0 0 auto" } })
  ] });
  return /* @__PURE__ */ jsxs(
    "label",
    {
      className: [
        "hrl-field",
        error && "hrl-field--error",
        conExito && "hrl-field--exito",
        disabled && "hrl-field--deshabilitado",
        readOnly && !disabled && "hrl-field--lectura"
      ].filter(Boolean).join(" "),
      children: [
        info ? /* @__PURE__ */ jsx(Tooltip, { title: label, body: info, as: "span", children: /* @__PURE__ */ jsx("span", { id: idEtiqueta, className: "hrl-field__label", style: { cursor: "help" }, children: etiquetaVisible }) }) : /* @__PURE__ */ jsx("span", { id: idEtiqueta, className: labelHidden ? "hrl-oculto-visual" : "hrl-field__label", children: etiquetaVisible }),
        esSelect ? /* @__PURE__ */ jsxs(
          "select",
          {
            id: idControl,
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
              id: idControl,
              className: "hrl-field__input",
              type: NATIVOS.includes(kind) ? kind : kind === "password" && !verClave ? "password" : "text",
              inputMode: kind === "number" ? "decimal" : void 0,
              style: kind === "number" ? { textAlign: "right" } : void 0,
              disabled,
              readOnly,
              placeholder,
              value,
              onChange,
              autoComplete,
              autoFocus,
              "aria-labelledby": kind === "password" ? idEtiqueta : void 0,
              "aria-invalid": error ? true : void 0,
              "aria-describedby": describe,
              "aria-busy": checking ? true : void 0
            }
          ),
          checking && /* @__PURE__ */ jsx("span", { className: "hrl-field__girando", "aria-hidden": "true" }),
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
        checking && /* @__PURE__ */ jsx("span", { className: "hrl-field__hint", id: idComprobando, role: "status", children: typeof checking === "string" ? checking : "Comprobando\u2026" }),
        idExito && /* @__PURE__ */ jsxs("span", { className: "hrl-field__exito", id: idExito, children: [
          /* @__PURE__ */ jsx(Icon, { name: "sh-ok", size: 15 }),
          success
        ] }),
        hint && /* @__PURE__ */ jsx("span", { className: "hrl-field__hint", id: idPista, children: hint })
      ]
    }
  );
}
export {
  Input
};
//# sourceMappingURL=Input.js.map
