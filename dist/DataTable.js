import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Tooltip } from "./Tooltip.js";
import { Icon } from "./icons.js";
import { nextSort } from "./sort.js";
import { SkeletonRows } from "./Skeleton.js";
import { ROWS_PER_PAGE } from "./paginate.js";
import { Fichas } from "./Fichas.js";
import { useEsTelefono } from "./Capa.js";
function FlechaOrden({ estado }) {
  const activo = estado === "asc" || estado === "desc";
  return /* @__PURE__ */ jsx(
    Icon,
    {
      name: activo ? "sh-chevron-down" : "sh-sort",
      size: 13,
      style: {
        color: activo ? "var(--primary-text)" : "var(--subtle-foreground)",
        flex: "0 0 auto",
        transform: estado === "asc" ? "rotate(180deg)" : void 0
      }
    }
  );
}
function tramosDeGrupo(columns) {
  const tramos = [];
  for (const c of columns) {
    const ultimo = tramos.at(-1);
    if (ultimo && c.group && ultimo.group === c.group) ultimo.span += 1;
    else tramos.push({ group: c.group ?? null, span: 1, key: c.key, ayuda: c.groupTooltip });
  }
  return tramos;
}
const FILAS_FIJAS = ROWS_PER_PAGE;
function CasillaTodas({ estado, onChange }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = estado === "algunas";
  }, [estado]);
  return /* @__PURE__ */ jsx(
    "input",
    {
      ref,
      type: "checkbox",
      className: "hrl-table__casilla",
      checked: estado === "todas",
      onChange: (e) => onChange(e.target.checked),
      "aria-label": "Seleccionar todas las filas de la vista"
    }
  );
}
function useDesborde(ref) {
  const [desborda, setDesborda] = useState(false);
  useLayoutEffect(() => {
    const caja = ref.current;
    if (!caja || typeof ResizeObserver === "undefined") return void 0;
    let anchoDesbordado = null;
    const lado = () => caja.toggleAttribute("data-queda", caja.scrollWidth - caja.clientWidth - Math.abs(caja.scrollLeft) > 2);
    const medir = () => {
      const estilo = getComputedStyle(caja).overflowX;
      const pasa = caja.scrollWidth > caja.clientWidth + 1 && (estilo === "auto" || estilo === "scroll");
      if (pasa) anchoDesbordado = caja.clientWidth;
      else if (anchoDesbordado !== caja.clientWidth) anchoDesbordado = null;
      setDesborda(anchoDesbordado !== null);
      lado();
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(caja);
    if (caja.firstElementChild) ro.observe(caja.firstElementChild);
    caja.addEventListener("scroll", lado, { passive: true });
    return () => {
      ro.disconnect();
      caja.removeEventListener("scroll", lado);
    };
  }, [ref]);
  return desborda;
}
function DataTable({ mobile = "scroll", ...props }) {
  const telefono = useEsTelefono();
  return mobile === "cards" && telefono ? /* @__PURE__ */ jsx(TablaEnFichas, { ...props }) : /* @__PURE__ */ jsx(Tabla, { ...props });
}
function TablaEnFichas({ selectable = false, selected = [], onSelectionChange, rowLabel, loading = false, loadingRows = 5, ...props }) {
  const { rows, rowKey } = props;
  const claves = selectable && rowKey ? rows.map(rowKey) : null;
  const seleccion = claves && {
    estado: claves.length && claves.every((k) => selected.includes(k)) ? "todas" : "algunas",
    tiene: (k) => selected.includes(k),
    nombre: (fila, k) => rowLabel ? rowLabel(fila) : k,
    alternar: (k, marcar) => onSelectionChange?.(marcar ? [...selected, k] : selected.filter((x) => x !== k)),
    todas: (marcar) => {
      const resto = selected.filter((k) => !claves.includes(k));
      onSelectionChange?.(marcar ? [...resto, ...claves] : resto);
    }
  };
  return /* @__PURE__ */ jsx(Fichas, { ...props, loading, loadingRows, seleccion });
}
function Tabla({
  columns,
  rows,
  sort,
  onSortChange,
  rowKey,
  legend,
  empty,
  changing,
  rowClass,
  /* Mientras es true se pintan filas fantasma en lugar de la tabla vacía:
     así la altura no salta cuando llegan los datos. */
  loading = false,
  loadingRows = 5,
  /* Cabecera fija (2.4.0): 'auto' la fija cuando hay más filas que una página
     (FILAS_FIJAS); true siempre; false nunca. Con ella, la tabla se desplaza
     dentro de su caja (hasta el 70 % de la ventana) y la cabecera queda a la
     vista: en una tabla larga, a la fila 30 ya no se sabe qué columna es cuál.
     La caja ya desplazaba en horizontal, y un elemento fijo se fija contra la
     caja que desplaza, no contra la página: por eso la tabla larga necesita su
     propio desplazamiento vertical. */
  stickyHeader = "auto",
  /* Selección de filas (2.5.0): una casilla al inicio de cada fila y otra en
     la cabecera para todas las de la vista. `selected` son las claves
     (`rowKey`) elegidas; `onSelectionChange` recibe la lista nueva. Las
     acciones sobre lo elegido van en BulkBar. `rowLabel(fila)` nombra cada
     casilla para el lector de pantalla («Seleccionar: Nutrición, octubre»). */
  selectable = false,
  selected = [],
  onSelectionChange,
  rowLabel
}) {
  const conGrupos = columns.some((c) => c.group);
  const conCasilla = selectable && Boolean(rowKey);
  const claves = conCasilla && !loading ? rows.map(rowKey) : [];
  const elegidas = new Set(selected);
  const enVista = claves.filter((k) => elegidas.has(k)).length;
  const estadoTodas = !claves.length || enVista === 0 ? "ninguna" : enVista === claves.length ? "todas" : "algunas";
  const alternarTodas = (marcar) => {
    const resto = selected.filter((k) => !claves.includes(k));
    onSelectionChange?.(marcar ? [...resto, ...claves] : resto);
  };
  const alternar = (k, marcar) => onSelectionChange?.(marcar ? [...selected, k] : selected.filter((x) => x !== k));
  const hayFija = columns[0]?.sticky === true;
  const claseFija = (i) => hayFija && i === 0 ? conCasilla ? "hrl-table__fija hrl-table__fija--tras-casilla" : "hrl-table__fija" : void 0;
  const caja = useRef(null);
  const desborda = useDesborde(caja);
  const fija = stickyHeader === true || stickyHeader === "auto" && !loading && rows.length > FILAS_FIJAS;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: caja,
      className: ["hrl-table-wrap", desborda && !conCasilla && "hrl-table-wrap--desborda", changing && "hrl-table-wrap--cambiando", fija && "hrl-table-wrap--fija", (fija || hayFija) && "hrl-table-wrap--desplaza"].filter(Boolean).join(" "),
      tabIndex: fija || hayFija || desborda ? 0 : void 0,
      role: fija || hayFija || desborda ? "region" : void 0,
      "aria-label": fija || hayFija || desborda ? "Tabla con desplazamiento" : void 0,
      children: [
        /* @__PURE__ */ jsxs("table", { className: "hrl-table", children: [
          /* @__PURE__ */ jsxs("thead", { children: [
            conGrupos && /* @__PURE__ */ jsxs("tr", { className: "hrl-table__grupos", children: [
              conCasilla && /* @__PURE__ */ jsx("th", { className: hayFija ? "hrl-table__casilla-celda hrl-table__fija" : "hrl-table__casilla-celda", "aria-hidden": "true" }),
              tramosDeGrupo(columns).map((t) => /* @__PURE__ */ jsx("th", { colSpan: t.span, scope: t.group ? "colgroup" : void 0, children: t.group && t.ayuda ? /* @__PURE__ */ jsx(Tooltip, { title: t.group, body: t.ayuda, children: /* @__PURE__ */ jsx("span", { className: "hrl-table__head-cell", children: t.group }) }) : t.group }, `grupo-${t.key}`))
            ] }),
            /* @__PURE__ */ jsxs("tr", { children: [
              conCasilla && /* @__PURE__ */ jsx("th", { className: hayFija ? "hrl-table__casilla-celda hrl-table__fija" : "hrl-table__casilla-celda", children: /* @__PURE__ */ jsx(CasillaTodas, { estado: estadoTodas, onChange: alternarTodas }) }),
              columns.map((c, indice) => {
                const estado = sort?.key === c.key ? sort.dir : "none";
                const contenido = /* @__PURE__ */ jsxs("span", { className: "hrl-table__head-cell", style: { justifyContent: c.align === "right" ? "flex-end" : void 0 }, children: [
                  c.label,
                  c.sortable && /* @__PURE__ */ jsx(FlechaOrden, { estado })
                ] });
                return /* @__PURE__ */ jsx(
                  "th",
                  {
                    className: claseFija(indice),
                    style: { width: c.width, textAlign: c.align ?? "left" },
                    "aria-sort": estado === "asc" ? "ascending" : estado === "desc" ? "descending" : void 0,
                    children: c.sortable ? /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-table__sort", onClick: () => onSortChange(nextSort(sort, c)), children: c.tooltip ? /* @__PURE__ */ jsx(Tooltip, { title: c.label, body: c.tooltip, focusable: false, children: contenido }) : contenido }) : c.tooltip ? /* @__PURE__ */ jsx(Tooltip, { title: c.label, body: c.tooltip, children: contenido }) : contenido
                  },
                  c.key
                );
              })
            ] })
          ] }),
          /* @__PURE__ */ jsx("tbody", { children: loading ? /* @__PURE__ */ jsx(SkeletonRows, { rows: loadingRows, columns: columns.length + (conCasilla ? 1 : 0) }) : rows.length === 0 ? /* @__PURE__ */ jsx("tr", { children: /* @__PURE__ */ jsx("td", { colSpan: columns.length + (conCasilla ? 1 : 0), className: "hrl-table__empty", children: empty ?? "Sin registros." }) }) : rows.map((fila, i) => {
            const clave = rowKey ? rowKey(fila) : i;
            const marcada = conCasilla && elegidas.has(clave);
            return /* @__PURE__ */ jsxs(
              "tr",
              {
                className: [rowClass?.(fila), marcada && "hrl-fila--elegida"].filter(Boolean).join(" ") || void 0,
                style: { animationDelay: `${Math.min(i, 14) * 30}ms` },
                children: [
                  conCasilla && /* @__PURE__ */ jsx("td", { className: hayFija ? "hrl-table__casilla-celda hrl-table__fija" : "hrl-table__casilla-celda", children: /* @__PURE__ */ jsx(
                    "input",
                    {
                      type: "checkbox",
                      className: "hrl-table__casilla",
                      checked: marcada,
                      onChange: (e) => alternar(clave, e.target.checked),
                      "aria-label": `Seleccionar: ${rowLabel ? rowLabel(fila) : clave}`
                    }
                  ) }),
                  columns.map((c, indice) => /* @__PURE__ */ jsx("td", { className: claseFija(indice), style: { textAlign: c.align ?? "left" }, children: c.render ? c.render(fila) : fila[c.key] }, c.key))
                ]
              },
              clave
            );
          }) })
        ] }),
        legend && /* @__PURE__ */ jsx("div", { className: "hrl-legend", children: legend })
      ]
    }
  );
}
export {
  DataTable
};
//# sourceMappingURL=DataTable.js.map
