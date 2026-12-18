import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./icons.js";
function EditableCell({ value, label, kind = "text", onSave, validate, format = (v) => v, disabled = false, placeholder = "\u2014" }) {
  const [editando, setEditando] = useState(false);
  const [borrador, setBorrador] = useState("");
  const [error, setError] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const campo = useRef(null);
  const boton = useRef(null);
  useEffect(() => {
    if (editando) campo.current?.select();
  }, [editando]);
  const abrir = () => {
    if (disabled) return;
    setBorrador(value == null ? "" : String(value));
    setError(null);
    setEditando(true);
  };
  const salir = () => {
    setEditando(false);
    requestAnimationFrame(() => boton.current?.focus());
  };
  const guardar = async () => {
    const crudo = kind === "number" ? borrador.trim() === "" ? null : Number(borrador) : borrador;
    if (kind === "number" && crudo != null && Number.isNaN(crudo)) {
      setError("Escriba un n\xFAmero.");
      return;
    }
    const problema = validate?.(crudo);
    if (problema) {
      setError(problema);
      return;
    }
    if (crudo === value || crudo == null && value == null) {
      salir();
      return;
    }
    try {
      setGuardando(true);
      await onSave?.(crudo);
      salir();
    } catch (e) {
      setError(e?.message ?? "No se pudo guardar.");
    } finally {
      setGuardando(false);
    }
  };
  if (!editando) {
    return /* @__PURE__ */ jsxs(
      "button",
      {
        ref: boton,
        type: "button",
        className: "hrl-celda-editable",
        onClick: abrir,
        onKeyDown: (e) => e.key === "F2" && abrir(),
        disabled,
        "aria-label": `${label}: ${value == null || value === "" ? "vac\xEDo" : format(value)}. Editar`,
        children: [
          /* @__PURE__ */ jsx("span", { children: value == null || value === "" ? placeholder : format(value) }),
          !disabled && /* @__PURE__ */ jsx(Icon, { name: "sh-pencil", size: 13, className: "hrl-celda-editable__lapiz" })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxs("span", { className: `hrl-celda-editable__campo${error ? " hrl-celda-editable__campo--error" : ""}`, children: [
    /* @__PURE__ */ jsx(
      "input",
      {
        ref: campo,
        type: "text",
        inputMode: kind === "number" ? "decimal" : void 0,
        value: borrador,
        "aria-label": label,
        "aria-invalid": error ? true : void 0,
        "aria-busy": guardando || void 0,
        disabled: guardando,
        onChange: (e) => {
          setBorrador(e.target.value);
          setError(null);
        },
        onKeyDown: (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            guardar();
          } else if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            salir();
          }
        },
        onBlur: () => !guardando && guardar()
      }
    ),
    error && /* @__PURE__ */ jsx("span", { className: "hrl-celda-editable__error", role: "alert", children: error })
  ] });
}
export {
  EditableCell
};
//# sourceMappingURL=EditableCell.js.map
