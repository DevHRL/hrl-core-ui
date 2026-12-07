import { jsx, jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./icons.js";
import { devolverFoco } from "./focus.js";
import { useAnchoredPanel, useCloseOutside } from "./flotante.js";
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const SEMANA = [
  ["Lun", "Lunes"],
  ["Mar", "Martes"],
  ["Mi\xE9", "Mi\xE9rcoles"],
  ["Jue", "Jueves"],
  ["Vie", "Viernes"],
  ["S\xE1b", "S\xE1bado"],
  ["Dom", "Domingo"]
];
const dosCifras = (n) => String(n).padStart(2, "0");
const aIso = (a, m, d) => `${a}-${dosCifras(m)}-${dosCifras(d)}`;
const diasDelMes = (a, m) => new Date(Date.UTC(a, m, 0)).getUTCDate();
function leerIso(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? "");
  return m ? { a: +m[1], m: +m[2], d: +m[3] } : null;
}
function aTexto(iso) {
  const f = leerIso(iso);
  return f ? `${dosCifras(f.d)}/${dosCifras(f.m)}/${f.a}` : "";
}
function enmascarar(texto) {
  const cifras = texto.replace(/\D/g, "").slice(0, 8);
  return [cifras.slice(0, 2), cifras.slice(2, 4), cifras.slice(4)].filter(Boolean).join("/");
}
function textoAIso(texto) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto);
  if (!m) return null;
  const [d, mes, a] = [+m[1], +m[2], +m[3]];
  if (mes < 1 || mes > 12 || d < 1 || d > diasDelMes(a, mes)) return null;
  return aIso(a, mes, d);
}
const enRango = (iso, min, max) => (!min || iso >= min) && (!max || iso <= max);
function DateField({
  label = "Fecha",
  value = "",
  onChange,
  min,
  max,
  placeholder = "dd/mm/aaaa",
  required = false,
  disabled = false,
  error,
  hint
}) {
  const base = useId();
  const [texto, setTexto] = useState(aTexto(value));
  const [invalido, setInvalido] = useState(false);
  const [abierto, setAbierto] = useState(false);
  const hoy = /* @__PURE__ */ new Date();
  const inicial = leerIso(value) ?? { a: hoy.getFullYear(), m: hoy.getMonth() + 1, d: hoy.getDate() };
  const [vista, setVista] = useState({ a: inicial.a, m: inicial.m });
  const [enfocado, setEnfocado] = useState(inicial.d);
  const refCampo = useRef(null);
  const refBoton = useRef(null);
  const refPanel = useRef(null);
  const refDias = useRef({});
  useEffect(() => {
    if (textoAIso(texto) !== value) setTexto(aTexto(value));
  }, [value]);
  const cerrar = useCallback((conFoco = true) => {
    setAbierto(false);
    if (conFoco) devolverFoco(refBoton.current);
  }, []);
  const abrir = () => {
    const f = leerIso(value) ?? { a: hoy.getFullYear(), m: hoy.getMonth() + 1, d: hoy.getDate() };
    setVista({ a: f.a, m: f.m });
    setEnfocado(f.d);
    setAbierto(true);
  };
  const colocacion = useAnchoredPanel(abierto, refCampo, refPanel, { minWidth: 300 });
  useCloseOutside(abierto, [refCampo, refPanel], cerrar);
  useEffect(() => {
    if (abierto && colocacion) refDias.current[enfocado]?.focus({ preventScroll: true });
  }, [abierto, colocacion, enfocado, vista]);
  useEffect(() => {
    if (!abierto) return void 0;
    const alTeclear = (e) => {
      const panel = refPanel.current;
      if (!panel?.contains(document.activeElement)) return;
      if (e.key !== "Escape" && e.key !== "Tab") return;
      e.preventDefault();
      e.stopPropagation();
      if (e.key === "Tab") {
        const enfocables = [...panel.querySelectorAll('button:not([disabled]):not([tabindex="-1"])')];
        const siguiente = enfocables.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1);
        if (siguiente >= 0 && siguiente < enfocables.length) {
          enfocables[siguiente].focus();
          return;
        }
      }
      cerrar();
    };
    window.addEventListener("keydown", alTeclear, true);
    return () => window.removeEventListener("keydown", alTeclear, true);
  }, [abierto, cerrar]);
  const elegir = (d) => {
    const iso = aIso(vista.a, vista.m, d);
    if (!enRango(iso, min, max)) return;
    setTexto(aTexto(iso));
    setInvalido(false);
    onChange?.(iso);
    cerrar();
  };
  const cambiarMes = (paso, dia = enfocado) => {
    const total = vista.m - 1 + paso;
    const a = vista.a + Math.floor(total / 12);
    const m = (total % 12 + 12) % 12 + 1;
    setVista({ a, m });
    setEnfocado(Math.min(dia, diasDelMes(a, m)));
  };
  const ir = (d) => {
    const total = diasDelMes(vista.a, vista.m);
    if (d < 1) {
      const anterior = vista.m === 1 ? diasDelMes(vista.a - 1, 12) : diasDelMes(vista.a, vista.m - 1);
      cambiarMes(-1, anterior + d);
    } else if (d > total) {
      cambiarMes(1, d - total);
    } else {
      setEnfocado(d);
    }
  };
  const alTeclearDia = (e, d) => {
    const pasos = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (e.key in pasos) {
      e.preventDefault();
      ir(d + pasos[e.key]);
    } else if (e.key === "Home") {
      e.preventDefault();
      setEnfocado(1);
    } else if (e.key === "End") {
      e.preventDefault();
      setEnfocado(diasDelMes(vista.a, vista.m));
    } else if (e.key === "PageUp" || e.key === "PageDown") {
      e.preventDefault();
      cambiarMes(e.key === "PageUp" ? -1 : 1);
    }
  };
  const mensaje = error ?? (invalido ? "Escribe una fecha v\xE1lida (dd/mm/aaaa)." : null);
  const describe = [mensaje && `${base}-error`, hint && `${base}-pista`].filter(Boolean).join(" ") || void 0;
  const totalDias = diasDelMes(vista.a, vista.m);
  const desfase = (new Date(Date.UTC(vista.a, vista.m - 1, 1)).getUTCDay() + 6) % 7;
  const celdas = [...Array.from({ length: desfase }, () => null), ...Array.from({ length: totalDias }, (_, i) => i + 1)];
  const semanas = Array.from({ length: Math.ceil(celdas.length / 7) }, (_, i) => celdas.slice(i * 7, i * 7 + 7));
  const elegido = leerIso(value);
  const hoyIso = aIso(hoy.getFullYear(), hoy.getMonth() + 1, hoy.getDate());
  return /* @__PURE__ */ jsxs("div", { className: `hrl-field${mensaje ? " hrl-field--error" : ""}`, children: [
    /* @__PURE__ */ jsxs("label", { className: "hrl-field__label", htmlFor: `${base}-input`, children: [
      label,
      required && /* @__PURE__ */ jsx("span", { className: "hrl-field__req", children: "*" })
    ] }),
    /* @__PURE__ */ jsxs("span", { ref: refCampo, className: "hrl-field__wrap", children: [
      /* @__PURE__ */ jsx(
        "input",
        {
          id: `${base}-input`,
          className: "hrl-field__input",
          inputMode: "numeric",
          autoComplete: "off",
          placeholder,
          value: texto,
          disabled,
          required,
          "aria-invalid": mensaje ? true : void 0,
          "aria-describedby": describe,
          onChange: (e) => {
            const siguiente = enmascarar(e.target.value);
            setTexto(siguiente);
            if (!siguiente) {
              setInvalido(false);
              onChange?.("");
              return;
            }
            const iso = textoAIso(siguiente);
            if (iso && enRango(iso, min, max)) {
              setInvalido(false);
              onChange?.(iso);
            }
          },
          onBlur: () => {
            const iso = textoAIso(texto);
            setInvalido(Boolean(texto) && !(iso && enRango(iso, min, max)));
          }
        }
      ),
      /* @__PURE__ */ jsx(
        "button",
        {
          ref: refBoton,
          type: "button",
          className: "hrl-field__ver",
          "aria-label": `Elegir ${label.toLowerCase()} en el calendario`,
          "aria-haspopup": "dialog",
          "aria-expanded": abierto,
          disabled,
          onClick: () => abierto ? cerrar() : abrir(),
          children: /* @__PURE__ */ jsx(Icon, { name: "sh-calendar", size: 17 })
        }
      )
    ] }),
    abierto && createPortal(
      /* @__PURE__ */ jsxs(
        "div",
        {
          ref: refPanel,
          role: "dialog",
          "aria-label": `Calendario: ${label}`,
          className: `hrl-portal hrl-menu hrl-fecha__panel${colocacion?.haciaAbajo === false ? " hrl-menu--arriba" : ""}`,
          style: {
            top: colocacion?.top,
            bottom: colocacion?.bottom,
            left: colocacion?.left ?? 0,
            width: colocacion?.width,
            maxHeight: colocacion?.maxHeight,
            visibility: colocacion ? void 0 : "hidden"
          },
          children: [
            /* @__PURE__ */ jsxs("div", { className: "hrl-fecha__cabecera", children: [
              /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-iconbtn", "aria-label": "Mes anterior", onClick: () => cambiarMes(-1), children: /* @__PURE__ */ jsx(Icon, { name: "sh-chevron", size: 16, style: { transform: "rotate(180deg)" } }) }),
              /* @__PURE__ */ jsx("span", { className: "hrl-fecha__mes", "aria-live": "polite", children: `${MESES[vista.m - 1][0].toUpperCase()}${MESES[vista.m - 1].slice(1)} de ${vista.a}` }),
              /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-iconbtn", "aria-label": "Mes siguiente", onClick: () => cambiarMes(1), children: /* @__PURE__ */ jsx(Icon, { name: "sh-chevron", size: 16 }) })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "hrl-cal", role: "grid", "aria-label": `${MESES[vista.m - 1]} de ${vista.a}`, children: [
              /* @__PURE__ */ jsx("div", { className: "hrl-cal__semana", role: "row", children: SEMANA.map(([corto, largo]) => /* @__PURE__ */ jsx("span", { role: "columnheader", "aria-label": largo, className: "hrl-cal__cabecera", children: corto }, corto)) }),
              /* @__PURE__ */ jsx("div", { className: "hrl-cal__rejilla", children: semanas.map((semana, i) => /* @__PURE__ */ jsx("div", { role: "row", className: "hrl-cal__fila", children: semana.map((d, j) => {
                if (d == null) return /* @__PURE__ */ jsx("span", { role: "gridcell", className: "hrl-cal__hueco hrl-fecha__hueco" }, `h${j}`);
                const iso = aIso(vista.a, vista.m, d);
                const esElegido = elegido && elegido.a === vista.a && elegido.m === vista.m && elegido.d === d;
                const fuera = !enRango(iso, min, max);
                return /* @__PURE__ */ jsx(
                  "button",
                  {
                    ref: (n) => {
                      refDias.current[d] = n;
                    },
                    type: "button",
                    role: "gridcell",
                    "aria-selected": Boolean(esElegido),
                    "aria-current": iso === hoyIso ? "date" : void 0,
                    "aria-label": `${SEMANA[(desfase + d - 1) % 7][1]} ${d} de ${MESES[vista.m - 1]}`,
                    "aria-disabled": fuera || void 0,
                    tabIndex: d === enfocado ? 0 : -1,
                    className: `hrl-cal__dia hrl-fecha__dia${esElegido ? " hrl-cal__dia--on" : ""}${(desfase + d - 1) % 7 >= 5 ? " hrl-cal__dia--finde" : ""}${iso === hoyIso ? " hrl-fecha__dia--hoy" : ""}${fuera ? " hrl-fecha__dia--fuera" : ""}`,
                    onClick: () => elegir(d),
                    onKeyDown: (e) => alTeclearDia(e, d),
                    children: /* @__PURE__ */ jsx("span", { className: "hrl-cal__num", children: d })
                  },
                  d
                );
              }) }, i)) })
            ] })
          ]
        }
      ),
      document.body
    ),
    mensaje && /* @__PURE__ */ jsxs("span", { className: "hrl-field__error", id: `${base}-error`, children: [
      /* @__PURE__ */ jsx(Icon, { name: "sh-crit", size: 15 }),
      mensaje
    ] }),
    hint && /* @__PURE__ */ jsx("span", { className: "hrl-field__hint", id: `${base}-pista`, children: hint })
  ] });
}
export {
  DateField
};
//# sourceMappingURL=DateField.js.map
