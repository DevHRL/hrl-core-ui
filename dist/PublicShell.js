import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useId, useState } from "react";
import { HrlLogo } from "./HrlLogo.js";
import { Icon, Sprite } from "./icons.js";
import { readTheme } from "./theme.js";
import { cx } from "./variants.js";
const ID_CONTENIDO_PUBLICO = "contenido-principal";
function Enlace({ as: Componente, href, children, ...resto }) {
  if (Componente && href && !href.startsWith("#")) return /* @__PURE__ */ jsx(Componente, { href, ...resto, children });
  return /* @__PURE__ */ jsx("a", { href, ...resto, children });
}
function PublicShell({ brand, links = [], cta, footer, themeKey, linkComponent, logo, children }) {
  const [activa, setActiva] = useState(null);
  const [menu, setMenu] = useState(false);
  const idMenu = useId();
  useEffect(() => {
    if (themeKey) document.documentElement.dataset.temaHrl = readTheme(themeKey);
  }, [themeKey]);
  useEffect(() => {
    const anclas2 = links.map((l) => l.href).filter((h) => h?.startsWith("#") && h.length > 1);
    const secciones = anclas2.map((h) => document.getElementById(h.slice(1))).filter(Boolean);
    if (!secciones.length || typeof IntersectionObserver === "undefined") return void 0;
    const observador = new IntersectionObserver(
      (entradas) => {
        const visible = entradas.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActiva(`#${visible.target.id}`);
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    secciones.forEach((s) => observador.observe(s));
    return () => observador.disconnect();
  }, [links]);
  useEffect(() => {
    if (!menu) return void 0;
    const alTeclear = (e) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [menu]);
  const accion = cta && (cta.href ? /* @__PURE__ */ jsx(Enlace, { as: linkComponent, href: cta.href, className: "hrl-btn hrl-btn--cta hrl-publico__cta", onClick: cta.onClick, children: cta.label }) : /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-btn hrl-btn--cta hrl-publico__cta", onClick: cta.onClick, children: cta.label }));
  const anclas = (clase) => links.map((l) => /* @__PURE__ */ jsx(
    Enlace,
    {
      as: linkComponent,
      href: l.href,
      className: clase,
      "aria-current": activa === l.href ? "location" : void 0,
      onClick: () => setMenu(false),
      children: l.label
    },
    l.href
  ));
  return /* @__PURE__ */ jsxs("div", { className: cx("hrl-nuevo", "hrl-publico"), children: [
    /* @__PURE__ */ jsx(Sprite, {}),
    /* @__PURE__ */ jsx("a", { className: "hrl-saltar", href: `#${ID_CONTENIDO_PUBLICO}`, children: "Saltar al contenido" }),
    /* @__PURE__ */ jsxs("header", { className: "hrl-publico__cabecera", children: [
      /* @__PURE__ */ jsxs("div", { className: "hrl-publico__barra", children: [
        /* @__PURE__ */ jsxs("a", { className: "hrl-publico__marca", href: "#", onClick: (e) => {
          e.preventDefault();
          window.scrollTo({ top: 0 });
        }, children: [
          logo === void 0 ? /* @__PURE__ */ jsx(HrlLogo, { width: 168 }) : logo,
          brand && /* @__PURE__ */ jsx("span", { className: "hrl-publico__sistema", children: brand })
        ] }),
        links.length > 0 && /* @__PURE__ */ jsx("nav", { className: "hrl-publico__nav", "aria-label": "Secciones de la p\xE1gina", children: anclas("hrl-publico__ancla") }),
        /* @__PURE__ */ jsxs("div", { className: "hrl-publico__acciones", children: [
          accion,
          links.length > 0 && /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              className: "hrl-iconbtn hrl-publico__menu",
              "aria-expanded": menu,
              "aria-controls": idMenu,
              "aria-label": menu ? "Cerrar el men\xFA" : "Abrir el men\xFA",
              onClick: () => setMenu((v) => !v),
              children: /* @__PURE__ */ jsx(Icon, { name: menu ? "sh-close" : "sh-lines", size: 20 })
            }
          )
        ] })
      ] }),
      links.length > 0 && /* @__PURE__ */ jsx("nav", { id: idMenu, className: "hrl-publico__desplegable", "aria-label": "Secciones de la p\xE1gina", hidden: !menu, children: anclas("hrl-publico__desplegable-ancla") })
    ] }),
    /* @__PURE__ */ jsx("main", { id: ID_CONTENIDO_PUBLICO, tabIndex: -1, className: "hrl-publico__contenido", children }),
    footer && /* @__PURE__ */ jsx("footer", { className: "hrl-publico__pie", children: /* @__PURE__ */ jsxs("div", { className: "hrl-publico__contenedor", children: [
      footer.columns?.length > 0 && /* @__PURE__ */ jsxs("div", { className: "hrl-publico__pie-columnas", children: [
        /* @__PURE__ */ jsxs("div", { className: "hrl-publico__pie-marca", children: [
          /* @__PURE__ */ jsx(HrlLogo, { width: 150 }),
          brand && /* @__PURE__ */ jsx("p", { children: brand })
        ] }),
        footer.columns.map((c) => /* @__PURE__ */ jsxs("div", { className: "hrl-publico__pie-columna", children: [
          /* @__PURE__ */ jsx("h2", { children: c.title }),
          c.links && /* @__PURE__ */ jsx("ul", { children: c.links.map((l) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Enlace, { as: linkComponent, href: l.href, children: l.label }) }, l.href)) }),
          c.children
        ] }, c.title))
      ] }),
      footer.legal && /* @__PURE__ */ jsx("p", { className: "hrl-publico__legal", children: footer.legal })
    ] }) })
  ] });
}
export {
  ID_CONTENIDO_PUBLICO,
  PublicShell
};
//# sourceMappingURL=PublicShell.js.map
