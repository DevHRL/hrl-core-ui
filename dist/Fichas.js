import { jsx, jsxs } from "react/jsx-runtime";
import { Checkbox } from "./Checkbox.js";
import { Skeleton } from "./Skeleton.js";
function repartir(columns) {
  const visibles = columns.filter((c) => c.mobile !== "hidden");
  const iTitulo = Math.max(0, visibles.findIndex((c) => c.mobile === "title") >= 0 ? visibles.findIndex((c) => c.mobile === "title") : visibles.findIndex((c) => c.label));
  const r = { antes: [], titulo: visibles[iTitulo], datos: [], acciones: [] };
  visibles.forEach((c, i) => {
    if (i === iTitulo) return;
    if (c.mobile === "actions" || !c.label && i > iTitulo) r.acciones.push(c);
    else if (!c.label) r.antes.push(c);
    else r.datos.push(c);
  });
  return r;
}
const valor = (c, fila) => c.render ? c.render(fila) : fila[c.key];
function Orden({ columns, sort, onSortChange }) {
  const ordenables = columns.filter((c) => c.sortable && typeof c.label === "string");
  if (!onSortChange || ordenables.length === 0) return null;
  const actual = ordenables.some((c) => c.key === sort?.key) ? `${sort.key}|${sort.dir}` : "";
  return /* @__PURE__ */ jsxs("label", { className: "hrl-fichas__orden", children: [
    /* @__PURE__ */ jsx("span", { children: "Ordenar por" }),
    /* @__PURE__ */ jsxs(
      "select",
      {
        className: "hrl-select-mini",
        value: actual,
        onChange: (e) => {
          const [key, dir] = e.target.value.split("|");
          onSortChange(key ? { key, dir } : { key: null, dir: null });
        },
        children: [
          /* @__PURE__ */ jsx("option", { value: "", children: "Como lleg\xF3" }),
          ordenables.flatMap((c) => [
            /* @__PURE__ */ jsx("option", { value: `${c.key}|asc`, children: `${c.label} \u2191` }, `${c.key}-asc`),
            /* @__PURE__ */ jsx("option", { value: `${c.key}|desc`, children: `${c.label} \u2193` }, `${c.key}-desc`)
          ])
        ]
      }
    )
  ] });
}
function Fichas({ columns, rows, sort, onSortChange, rowKey, rowClass, empty, loading, loadingRows, changing, legend, seleccion }) {
  const { antes, titulo, datos, acciones } = repartir(columns);
  return /* @__PURE__ */ jsxs("div", { className: `hrl-fichas${changing ? " hrl-fichas--cambiando" : ""}`, children: [
    /* @__PURE__ */ jsxs("div", { className: "hrl-fichas__barra", children: [
      seleccion && rows.length > 0 && !loading && /* @__PURE__ */ jsx(Checkbox, { checked: seleccion.estado === "todas", onChange: seleccion.todas, label: "Seleccionar todas" }),
      /* @__PURE__ */ jsx(Orden, { columns, sort, onSortChange })
    ] }),
    loading ? /* @__PURE__ */ jsx("div", { className: "hrl-fichas__lista", "aria-hidden": "true", children: Array.from({ length: loadingRows }, (_, i) => /* @__PURE__ */ jsxs("div", { className: "hrl-ficha", children: [
      /* @__PURE__ */ jsx(Skeleton, { width: "60%" }),
      /* @__PURE__ */ jsx(Skeleton, { width: "100%" }),
      /* @__PURE__ */ jsx(Skeleton, { width: "80%" })
    ] }, i)) }) : rows.length === 0 ? /* @__PURE__ */ jsx("div", { className: "hrl-table__empty", children: empty ?? "Sin registros." }) : (
      /* role="list": Safari deja de anunciar la lista si no lleva viñetas. */
      /* @__PURE__ */ jsx("ul", { className: "hrl-fichas__lista", role: "list", children: rows.map((fila, i) => {
        const clave = rowKey ? rowKey(fila) : i;
        const marcada = seleccion?.tiene(clave);
        return /* @__PURE__ */ jsxs("li", { className: ["hrl-ficha", rowClass?.(fila), marcada && "hrl-ficha--elegida"].filter(Boolean).join(" "), children: [
          /* @__PURE__ */ jsxs("div", { className: "hrl-ficha__cabeza", children: [
            seleccion && /* @__PURE__ */ jsx(Checkbox, { checked: marcada, onChange: (v) => seleccion.alternar(clave, v), "aria-label": `Seleccionar: ${seleccion.nombre(fila, clave)}` }),
            antes.map((c) => /* @__PURE__ */ jsx("span", { children: valor(c, fila) }, c.key)),
            /* @__PURE__ */ jsx("div", { className: "hrl-ficha__titulo", children: titulo && valor(titulo, fila) }),
            acciones.map((c) => /* @__PURE__ */ jsx("div", { className: "hrl-ficha__acciones", children: valor(c, fila) }, c.key))
          ] }),
          datos.length > 0 && /* @__PURE__ */ jsx("dl", { className: "hrl-ficha__datos", children: datos.map((c) => /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("dt", { children: c.label }),
            /* @__PURE__ */ jsx("dd", { children: valor(c, fila) })
          ] }, c.key)) })
        ] }, clave);
      }) })
    ),
    legend && /* @__PURE__ */ jsx("div", { className: "hrl-legend", children: legend })
  ] });
}
export {
  Fichas
};
//# sourceMappingURL=Fichas.js.map
