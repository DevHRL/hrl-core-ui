import { jsx } from "react/jsx-runtime";
import { useLayoutEffect, useRef } from "react";
import { cx } from "./variants.js";
const ALINEACION = { start: "flex-start", center: "center", end: "flex-end", stretch: "stretch", baseline: "baseline" };
const REPARTO = { start: "flex-start", center: "center", end: "flex-end", between: "space-between" };
function Stack({
  direction = "column",
  gap = 4,
  align,
  justify,
  wrap = false,
  as: Etiqueta = "div",
  className,
  style,
  children,
  ...rest
}) {
  return /* @__PURE__ */ jsx(
    Etiqueta,
    {
      className: cx("hrl-stack", direction === "row" && "hrl-stack--fila", wrap && "hrl-stack--envuelta", className),
      style: {
        "--hrl-gap": `var(--space-${gap})`,
        alignItems: ALINEACION[align],
        justifyContent: REPARTO[justify],
        ...style
      },
      ...rest,
      children
    }
  );
}
function pistaConTope(n, min) {
  const g = "var(--hrl-gap)";
  const ancho = (k) => `calc((100% - ${k - 1} * ${g}) / ${k} - 0.5px)`;
  const umbral = (k) => `calc((${k * min}px + ${k - 1} * ${g} - 100%) * 999)`;
  if (n <= 1) return "100%";
  if (n >= 4 && n % 2 === 0) {
    const mitad = n / 2;
    return `clamp(${ancho(n)}, max(min(${ancho(mitad)}, max(0px, ${umbral(n)})), ${umbral(mitad)}), 100%)`;
  }
  return `clamp(${ancho(n)}, ${umbral(n)}, 100%)`;
}
function Grid({
  min,
  columns,
  gap = 4,
  as: Etiqueta = "div",
  className,
  style,
  children,
  ...rest
}) {
  const columnas = columns ? `repeat(auto-fill, minmax(${pistaConTope(columns, min ?? 160)}, 1fr))` : `repeat(auto-fill, minmax(min(100%, ${min ?? 240}px), 1fr))`;
  return /* @__PURE__ */ jsx(
    Etiqueta,
    {
      className: cx("hrl-grid", className),
      style: { "--hrl-gap": `var(--space-${gap})`, gridTemplateColumns: columnas, ...style },
      ...rest,
      children
    }
  );
}
const ANCHO = ".hrl-table-wrap, .hrl-table, .hrl-cal, .hrl-pasos, .hrl-trayecto, .hrl-tira, .hrl-grid, .hrl-mosaico";
const esCorta = (el) => el.classList.contains("hrl-section") && !el.classList.contains("hrl-section--ancha") && !el.querySelector(ANCHO);
function acomodar(contenedor) {
  const columnas = getComputedStyle(contenedor).gridTemplateColumns.split(" ").filter(Boolean).length || 1;
  const hijos = [...contenedor.children];
  let corrida = [];
  const cerrar = () => {
    const resto = corrida.length % columnas;
    corrida.forEach((el, i) => {
      const enUltimaFila = resto && i >= corrida.length - resto;
      if (columnas === 1 || corrida.length === 1) el.style.removeProperty("--hrl-mosaico-span");
      else if (!enUltimaFila) el.style.setProperty("--hrl-mosaico-span", "1");
      else {
        const k = i - (corrida.length - resto);
        const base = Math.floor(columnas / resto);
        el.style.setProperty("--hrl-mosaico-span", String(k === resto - 1 ? columnas - base * (resto - 1) : base));
      }
      el.toggleAttribute("data-mosaico", columnas > 1 && corrida.length > 1);
    });
    corrida = [];
  };
  for (const el of hijos) {
    if (esCorta(el)) corrida.push(el);
    else {
      cerrar();
      el.style.removeProperty("--hrl-mosaico-span");
      el.removeAttribute("data-mosaico");
    }
  }
  cerrar();
}
function Mosaic({ min = 420, gap = 4, stacked = false, as: Etiqueta = "div", className, style, children, ...rest }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return void 0;
    if (stacked) {
      for (const hijo of el.children) {
        hijo.style.removeProperty("--hrl-mosaico-span");
        hijo.removeAttribute("data-mosaico");
      }
      return void 0;
    }
    let pendiente = 0;
    const programar = () => {
      cancelAnimationFrame(pendiente);
      pendiente = requestAnimationFrame(() => acomodar(el));
    };
    acomodar(el);
    const ro = new ResizeObserver(programar);
    ro.observe(el);
    const mo = new MutationObserver(programar);
    mo.observe(el, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(pendiente);
      ro.disconnect();
      mo.disconnect();
    };
  }, [stacked]);
  return /* @__PURE__ */ jsx(
    Etiqueta,
    {
      ref,
      className: cx("hrl-mosaico", stacked && "hrl-mosaico--apilado", className),
      style: { "--hrl-gap": `var(--space-${gap})`, "--hrl-mosaico-min": `${min}px`, ...style },
      ...rest,
      children
    }
  );
}
function Columns({ gap = 4, as: Etiqueta = "div", className, style, children, ...rest }) {
  return /* @__PURE__ */ jsx("div", { className: "hrl-columnas-marco", children: /* @__PURE__ */ jsx(Etiqueta, { className: cx("hrl-columnas", className), style: { "--hrl-gap": `var(--space-${gap})`, ...style }, ...rest, children }) });
}
function Column({ span = 12, md, lg, as: Etiqueta = "div", className, style, children, ...rest }) {
  const acotar = (n) => Math.min(12, Math.max(1, Math.round(n)));
  return /* @__PURE__ */ jsx(
    Etiqueta,
    {
      className: cx("hrl-columna", className),
      style: {
        "--hrl-span": acotar(span),
        "--hrl-span-md": acotar(md ?? span),
        "--hrl-span-lg": acotar(lg ?? md ?? span),
        ...style
      },
      ...rest,
      children
    }
  );
}
export {
  Column,
  Columns,
  Grid,
  Mosaic,
  Stack
};
//# sourceMappingURL=Layout.js.map
