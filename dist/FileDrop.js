import { jsx, jsxs } from "react/jsx-runtime";
import { useId, useRef, useState } from "react";
import { Icon } from "./icons.js";
const tamano = (b) => b >= 1048576 ? `${(b / 1048576).toFixed(1).replace(".0", "")} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;
function aceptado(archivo, accept) {
  if (!accept) return true;
  const nombre = archivo.name.toLowerCase();
  return accept.split(",").map((a) => a.trim().toLowerCase()).some(
    (a) => a.startsWith(".") ? nombre.endsWith(a) : a.endsWith("/*") ? archivo.type.startsWith(a.slice(0, -1)) : archivo.type === a
  );
}
function FileDrop({ label = "Archivo", accept, multiple = false, maxSize, files = [], onFiles, onRemove, hint, error, disabled = false, busy = false }) {
  const base = useId();
  const entrada = useRef(null);
  const [encima, setEncima] = useState(false);
  const [rechazo, setRechazo] = useState(null);
  const bloqueado = disabled || busy;
  const recibir = (lista) => {
    const todos = [...lista ?? []];
    if (!todos.length) return;
    const elegidos = multiple ? todos : todos.slice(0, 1);
    const malos = elegidos.filter((a) => !aceptado(a, accept));
    const grandes = elegidos.filter((a) => maxSize && a.size > maxSize);
    const buenos = elegidos.filter((a) => !malos.includes(a) && !grandes.includes(a));
    const motivos = [
      malos.length && `${malos.map((a) => a.name).join(", ")}: no es del tipo pedido (${accept}).`,
      grandes.length && `${grandes.map((a) => a.name).join(", ")}: pesa m\xE1s de ${tamano(maxSize)}.`
    ].filter(Boolean);
    setRechazo(motivos.length ? motivos.join(" ") : null);
    if (buenos.length) onFiles?.(buenos);
  };
  const problema = error ?? rechazo;
  return /* @__PURE__ */ jsxs("div", { className: ["hrl-subir", encima && "hrl-subir--encima", problema && "hrl-subir--error", bloqueado && "hrl-subir--bloqueado"].filter(Boolean).join(" "), children: [
    /* @__PURE__ */ jsxs(
      "label",
      {
        className: "hrl-subir__zona",
        onDragOver: (e) => {
          if (bloqueado) return;
          e.preventDefault();
          setEncima(true);
        },
        onDragLeave: () => setEncima(false),
        onDrop: (e) => {
          e.preventDefault();
          setEncima(false);
          if (!bloqueado) recibir(e.dataTransfer?.files);
        },
        children: [
          /* @__PURE__ */ jsx(
            "input",
            {
              ref: entrada,
              className: "hrl-oculto-visual",
              type: "file",
              accept,
              multiple,
              disabled: bloqueado,
              "aria-describedby": [hint && `${base}-pista`, problema && `${base}-error`].filter(Boolean).join(" ") || void 0,
              onChange: (e) => {
                recibir(e.target.files);
                e.target.value = "";
              }
            }
          ),
          /* @__PURE__ */ jsx("span", { className: "hrl-subir__icono", children: busy ? /* @__PURE__ */ jsx("span", { className: "hrl-field__girando", "aria-hidden": "true" }) : /* @__PURE__ */ jsx(Icon, { name: "sh-upload", size: 22 }) }),
          /* @__PURE__ */ jsxs("span", { className: "hrl-subir__texto", children: [
            /* @__PURE__ */ jsx("strong", { children: busy ? "Leyendo el archivo\u2026" : `Elegir ${multiple ? "archivos" : "un archivo"}` }),
            /* @__PURE__ */ jsx("span", { className: "hrl-subir__arrastre", children: " o arrastrarlo aqu\xED" }),
            /* @__PURE__ */ jsxs("span", { className: "hrl-oculto-visual", children: [
              ": ",
              label
            ] })
          ] }),
          hint && /* @__PURE__ */ jsxs("span", { className: "hrl-subir__pista", id: `${base}-pista`, children: [
            hint,
            maxSize ? ` Hasta ${tamano(maxSize)}.` : ""
          ] })
        ]
      }
    ),
    problema && /* @__PURE__ */ jsxs("span", { className: "hrl-field__error", id: `${base}-error`, role: "alert", children: [
      /* @__PURE__ */ jsx(Icon, { name: "sh-crit", size: 15 }),
      problema
    ] }),
    files.length > 0 && /* @__PURE__ */ jsx("ul", { className: "hrl-subir__lista", "aria-label": `${label}: archivos elegidos`, children: files.map((a, i) => /* @__PURE__ */ jsxs("li", { className: "hrl-subir__archivo", children: [
      /* @__PURE__ */ jsx(Icon, { name: "sh-doc", size: 18 }),
      /* @__PURE__ */ jsx("span", { className: "hrl-subir__nombre", children: a.name }),
      a.size != null && /* @__PURE__ */ jsx("span", { className: "hrl-subir__peso", children: tamano(a.size) }),
      onRemove && /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-iconbtn", onClick: () => onRemove(a, i), "aria-label": `Quitar ${a.name}`, disabled: bloqueado, children: /* @__PURE__ */ jsx(Icon, { name: "sh-close", size: 16 }) })
    ] }, `${a.name}-${i}`)) })
  ] });
}
export {
  FileDrop
};
//# sourceMappingURL=FileDrop.js.map
