import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "./Button.js";
import { Icon } from "./icons.js";
function formatoTamano(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".0", "")} MB`;
}
function aceptado(archivo, accept) {
  if (!accept) return true;
  const nombre = archivo.name.toLowerCase();
  const tipo = (archivo.type || "").toLowerCase();
  return accept.split(",").map((a) => a.trim().toLowerCase()).filter(Boolean).some((regla) => {
    if (regla.startsWith(".")) return nombre.endsWith(regla);
    if (regla.endsWith("/*")) return tipo.startsWith(regla.slice(0, -1));
    return tipo === regla;
  });
}
function FileInput({
  label = "Archivo",
  accept,
  maxSize,
  value = null,
  onChange,
  onReject,
  preview,
  buttonLabel = "Elegir archivo",
  dropLabel = "Arrastra el archivo aqu\xED o",
  required = false,
  disabled = false,
  error,
  hint
}) {
  const base = useId();
  const refInput = useRef(null);
  const refCampo = useRef(null);
  const [motivo, setMotivo] = useState(null);
  const [encima, setEncima] = useState(false);
  const [miniatura, setMiniatura] = useState(null);
  useEffect(() => {
    if (preview !== "image" || !value || !String(value.type).startsWith("image/")) {
      setMiniatura(null);
      return void 0;
    }
    const url = URL.createObjectURL(value);
    setMiniatura(url);
    return () => URL.revokeObjectURL(url);
  }, [value, preview]);
  const recibir = (archivo) => {
    if (!archivo) return;
    let rechazo = null;
    if (!aceptado(archivo, accept)) rechazo = `\xAB${archivo.name}\xBB no es de un tipo admitido.`;
    else if (maxSize && archivo.size > maxSize) rechazo = `\xAB${archivo.name}\xBB pesa ${formatoTamano(archivo.size)}; el m\xE1ximo es ${formatoTamano(maxSize)}.`;
    setMotivo(rechazo);
    if (rechazo) {
      onReject?.(rechazo);
      return;
    }
    onChange?.(archivo);
  };
  const quitar = () => {
    setMotivo(null);
    if (refInput.current) refInput.current.value = "";
    onChange?.(null);
    requestAnimationFrame(() => refCampo.current?.querySelector("[data-elegir]")?.focus());
  };
  const mensaje = error ?? motivo;
  const describe = [mensaje && `${base}-error`, hint && `${base}-pista`].filter(Boolean).join(" ") || void 0;
  return /* @__PURE__ */ jsxs("div", { ref: refCampo, className: `hrl-field${mensaje ? " hrl-field--error" : ""}`, children: [
    /* @__PURE__ */ jsxs("span", { id: `${base}-etiqueta`, className: "hrl-field__label", children: [
      label,
      required && /* @__PURE__ */ jsx("span", { className: "hrl-field__req", children: "*" })
    ] }),
    /* @__PURE__ */ jsx(
      "input",
      {
        ref: refInput,
        type: "file",
        className: "hrl-oculto-visual",
        tabIndex: -1,
        "aria-hidden": "true",
        accept,
        disabled,
        onChange: (e) => recibir(e.target.files?.[0])
      }
    ),
    value ? /* @__PURE__ */ jsxs("div", { className: "hrl-archivo hrl-archivo--elegido", children: [
      miniatura ? /* @__PURE__ */ jsx("img", { className: "hrl-archivo__miniatura", src: miniatura, alt: "" }) : /* @__PURE__ */ jsx("span", { className: "hrl-archivo__icono", "aria-hidden": "true", children: /* @__PURE__ */ jsx(Icon, { name: "sh-doc", size: 20 }) }),
      /* @__PURE__ */ jsxs("span", { className: "hrl-archivo__datos", children: [
        /* @__PURE__ */ jsx("span", { className: "hrl-archivo__nombre", children: value.name }),
        /* @__PURE__ */ jsx("span", { className: "hrl-archivo__tamano", children: formatoTamano(value.size) })
      ] }),
      !disabled && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(
          Button,
          {
            tone: "ghost",
            size: "sm",
            "aria-label": `Cambiar ${label}`,
            "aria-describedby": describe,
            onClick: () => refInput.current?.click(),
            children: "Cambiar"
          }
        ),
        /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-iconbtn", "aria-label": `Quitar ${value.name}`, onClick: quitar, children: /* @__PURE__ */ jsx(Icon, { name: "sh-trash", size: 16 }) })
      ] })
    ] }) : /* @__PURE__ */ jsxs(
      "div",
      {
        className: `hrl-archivo${encima ? " hrl-archivo--encima" : ""}${disabled ? " hrl-archivo--inactivo" : ""}`,
        onDragOver: (e) => {
          if (disabled) return;
          e.preventDefault();
          setEncima(true);
        },
        onDragLeave: () => setEncima(false),
        onDrop: (e) => {
          e.preventDefault();
          setEncima(false);
          if (!disabled) recibir(e.dataTransfer.files?.[0]);
        },
        children: [
          /* @__PURE__ */ jsx("span", { className: "hrl-archivo__icono", "aria-hidden": "true", children: /* @__PURE__ */ jsx(Icon, { name: "sh-upload", size: 20 }) }),
          /* @__PURE__ */ jsx("span", { className: "hrl-archivo__texto", children: dropLabel }),
          /* @__PURE__ */ jsx(
            Button,
            {
              tone: "ghost",
              size: "sm",
              "data-elegir": "",
              disabled,
              "aria-label": `${buttonLabel}: ${label}${required ? " (obligatorio)" : ""}`,
              "aria-describedby": describe,
              onClick: () => refInput.current?.click(),
              children: buttonLabel
            }
          )
        ]
      }
    ),
    mensaje && /* @__PURE__ */ jsxs("span", { className: "hrl-field__error", id: `${base}-error`, children: [
      /* @__PURE__ */ jsx(Icon, { name: "sh-crit", size: 15 }),
      mensaje
    ] }),
    hint && /* @__PURE__ */ jsx("span", { className: "hrl-field__hint", id: `${base}-pista`, children: hint })
  ] });
}
export {
  FileInput
};
//# sourceMappingURL=FileInput.js.map
