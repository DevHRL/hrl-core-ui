import { jsx, jsxs } from "react/jsx-runtime";
import { useMemo } from "react";
import { Icon } from "./icons.js";
const TRAMOS = [
  { nombre: "Muy d\xE9bil", tono: "muy-debil" },
  { nombre: "D\xE9bil", tono: "debil" },
  { nombre: "Aceptable", tono: "aceptable" },
  { nombre: "Fuerte", tono: "fuerte" }
];
function passwordStrength(valor = "", { minLength = 10, forbidden = [] } = {}) {
  const reglas = [
    { ok: valor.length >= minLength, texto: `Al menos ${minLength} caracteres` },
    { ok: /[a-záéíóúñ]/.test(valor) && /[A-ZÁÉÍÓÚÑ]/.test(valor), texto: "May\xFAsculas y min\xFAsculas" },
    { ok: /\d/.test(valor), texto: "Alg\xFAn n\xFAmero" },
    { ok: /[^\p{L}\d]/u.test(valor), texto: "Alg\xFAn s\xEDmbolo o espacio" }
  ];
  const prohibido = forbidden.filter(Boolean).find((f) => f.length >= 3 && valor.toLowerCase().includes(f.toLowerCase()));
  if (prohibido) reglas.push({ ok: false, texto: `Que no contenga \xAB${prohibido}\xBB` });
  let puntos = reglas.filter((r) => r.ok).length;
  if (valor.length >= minLength + 6) puntos += 1;
  if (!reglas[0].ok || prohibido) puntos = Math.min(puntos, 1);
  const tramo = valor ? Math.min(3, Math.max(0, puntos - 1)) : null;
  return { tramo, reglas };
}
function PasswordStrength({ value = "", minLength = 10, forbidden = [], label = "Fuerza de la contrase\xF1a" }) {
  const { tramo, reglas } = useMemo(() => passwordStrength(value, { minLength, forbidden }), [value, minLength, forbidden]);
  const t = tramo == null ? null : TRAMOS[tramo];
  return /* @__PURE__ */ jsxs("div", { className: "hrl-fuerza", children: [
    /* @__PURE__ */ jsx("div", { className: "hrl-fuerza__barra", "aria-hidden": "true", children: TRAMOS.map((x, i) => /* @__PURE__ */ jsx("span", { className: `hrl-fuerza__tramo${t && i <= tramo ? ` hrl-fuerza__tramo--${t.tono}` : ""}` }, x.nombre)) }),
    /* @__PURE__ */ jsxs("p", { className: "hrl-fuerza__nombre", "aria-live": "polite", children: [
      label,
      ": ",
      /* @__PURE__ */ jsx("strong", { children: t ? t.nombre : "sin escribir" })
    ] }),
    /* @__PURE__ */ jsx("ul", { className: "hrl-fuerza__reglas", children: reglas.map((r) => /* @__PURE__ */ jsxs("li", { className: r.ok ? "hrl-fuerza__regla--ok" : void 0, children: [
      /* @__PURE__ */ jsx(Icon, { name: r.ok ? "sh-ok" : "sh-none", size: 14 }),
      /* @__PURE__ */ jsxs("span", { children: [
        r.texto,
        /* @__PURE__ */ jsx("span", { className: "hrl-oculto-visual", children: r.ok ? ": cumplido" : ": falta" })
      ] })
    ] }, r.texto)) })
  ] });
}
export {
  PasswordStrength,
  passwordStrength
};
//# sourceMappingURL=PasswordStrength.js.map
