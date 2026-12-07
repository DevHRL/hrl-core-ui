import { jsx, jsxs } from "react/jsx-runtime";
import { backdropForHour, LOGIN_BACKDROPS } from "./LoginScreen.js";
import { Mascot } from "./Mascot.js";
import { cx } from "./variants.js";
function Hero({ id = "inicio", eyebrow, title, description, actions, aside, mascot, backdrop = "band" }) {
  const fachada = backdrop === "auto" ? backdropForHour((/* @__PURE__ */ new Date()).getHours()) : LOGIN_BACKDROPS.includes(backdrop) ? backdrop : null;
  const fondo = fachada ? "fachada" : backdrop === "none" ? "plano" : "banda";
  const lado = aside ?? (mascot ? /* @__PURE__ */ jsx(Mascot, { state: mascot, size: "xl" }) : null);
  return /* @__PURE__ */ jsx("section", { id, className: "hrl-publico__seccion hrl-hero-seccion", "aria-labelledby": `${id}-titulo`, children: /* @__PURE__ */ jsx("div", { className: "hrl-publico__contenedor", children: /* @__PURE__ */ jsxs("div", { className: cx("hrl-hero", `hrl-hero--${fondo}`, fachada && `hrl-hero--${fachada}`), children: [
    /* @__PURE__ */ jsxs("div", { className: "hrl-hero__texto", children: [
      eyebrow && /* @__PURE__ */ jsx("p", { className: "hrl-hero__antetitulo", children: eyebrow }),
      /* @__PURE__ */ jsx("h1", { id: `${id}-titulo`, className: "hrl-hero__titulo", children: title }),
      description && /* @__PURE__ */ jsx("p", { className: "hrl-hero__descripcion", children: description }),
      actions && /* @__PURE__ */ jsx("div", { className: "hrl-hero__acciones", children: actions })
    ] }),
    lado && /* @__PURE__ */ jsx("div", { className: "hrl-hero__lado", children: lado }),
    fondo === "banda" && /* @__PURE__ */ jsxs("svg", { className: "hrl-banda__ondas", viewBox: "0 0 1200 72", preserveAspectRatio: "none", "aria-hidden": "true", focusable: "false", children: [
      /* @__PURE__ */ jsx("path", { d: "M0 40 C200 10 400 70 600 40 S1000 10 1200 35 V72 H0Z" }),
      /* @__PURE__ */ jsx("path", { d: "M0 52 C250 30 450 75 700 50 S1050 30 1200 50 V72 H0Z" }),
      /* @__PURE__ */ jsx("path", { d: "M0 62 C300 50 600 75 900 60 S1100 52 1200 60 V72 H0Z" })
    ] })
  ] }) }) });
}
export {
  Hero
};
//# sourceMappingURL=Hero.js.map
