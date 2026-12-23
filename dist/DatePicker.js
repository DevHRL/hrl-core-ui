import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Icon } from "./icons.js";
import { Capa, useEsTelefono } from "./Capa.js";
const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const SEMANA = [["Lu", "Lunes"], ["Ma", "Martes"], ["Mi", "Mi\xE9rcoles"], ["Ju", "Jueves"], ["Vi", "Viernes"], ["S\xE1", "S\xE1bado"], ["Do", "Domingo"]];
const aIso = (d) => d.toISOString().slice(0, 10);
const deIso = (s) => s ? /* @__PURE__ */ new Date(`${s}T00:00:00Z`) : null;
const sumarDias = (iso, n) => {
  const d = deIso(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return aIso(d);
};
const sumarMeses = (iso, n) => {
  const d = deIso(iso);
  const dia = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  const fin = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(dia, fin));
  return aIso(d);
};
const inicioDeMes = (iso) => `${iso.slice(0, 7)}-01`;
const finDeMes = (iso) => aIso(new Date(Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)), 0)));
const hoyLocal = () => {
  const d = /* @__PURE__ */ new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const formatearFecha = (iso) => iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : "";
const nombreLargo = (iso) => {
  const d = deIso(iso);
  return `${SEMANA[(d.getUTCDay() + 6) % 7][1]} ${d.getUTCDate()} de ${MESES[d.getUTCMonth()].toLowerCase()} de ${d.getUTCFullYear()}`;
};
function datePresets(mode, hoy) {
  if (mode === "range") {
    const mesAnterior = sumarMeses(inicioDeMes(hoy), -1);
    return [
      { label: "Hoy", value: { start: hoy, end: hoy } },
      { label: "\xDAltimos 7 d\xEDas", value: { start: sumarDias(hoy, -6), end: hoy } },
      { label: "\xDAltimos 30 d\xEDas", value: { start: sumarDias(hoy, -29), end: hoy } },
      { label: "Este mes", value: { start: inicioDeMes(hoy), end: hoy } },
      { label: "Mes anterior", value: { start: mesAnterior, end: finDeMes(mesAnterior) } },
      { label: "Este a\xF1o", value: { start: `${hoy.slice(0, 4)}-01-01`, end: hoy } }
    ];
  }
  return [
    { label: "Hoy", value: hoy },
    { label: "Ayer", value: sumarDias(hoy, -1) },
    { label: "Hace una semana", value: sumarDias(hoy, -7) }
  ];
}
function Mes({ visible, onVisible, foco, onFoco, elegir, valor, provisional, encima, onEncima, mode, min, max, hoy, autoFocus, vistos, conAnterior = true, conSiguiente = true }) {
  const anio = Number(visible.slice(0, 4));
  const mes = Number(visible.slice(5, 7));
  const total = new Date(Date.UTC(anio, mes, 0)).getUTCDate();
  const desfase = (new Date(Date.UTC(anio, mes - 1, 1)).getUTCDay() + 6) % 7;
  const rejilla = useRef(null);
  useEffect(() => {
    if (autoFocus) rejilla.current?.querySelector(`[data-fecha="${foco}"]`)?.focus();
  }, [foco, autoFocus]);
  const fuera = (iso) => min && iso < min || max && iso > max;
  const mover = (iso) => {
    if (fuera(iso)) return;
    onFoco(iso);
    if (!vistos.includes(iso.slice(0, 7))) onVisible(inicioDeMes(iso));
  };
  const tecla = (e, iso) => {
    const d = deIso(iso);
    const dia = (d.getUTCDay() + 6) % 7;
    const destinos = {
      ArrowLeft: () => sumarDias(iso, -1),
      ArrowRight: () => sumarDias(iso, 1),
      ArrowUp: () => sumarDias(iso, -7),
      ArrowDown: () => sumarDias(iso, 7),
      PageUp: () => sumarMeses(iso, -1),
      PageDown: () => sumarMeses(iso, 1),
      Home: () => sumarDias(iso, -dia),
      End: () => sumarDias(iso, 6 - dia)
    };
    if (destinos[e.key]) {
      e.preventDefault();
      mover(destinos[e.key]());
    }
  };
  const inicio = mode === "range" ? provisional ?? valor?.start : null;
  const fin = mode === "range" ? provisional ? encima ?? foco : valor?.end : null;
  const [desde, hasta] = inicio && fin ? [inicio, fin].sort() : [inicio, inicio];
  const focoEnMes = foco.slice(0, 7) === visible.slice(0, 7);
  const dias = Array.from({ length: total }, (_, i) => `${visible.slice(0, 7)}-${String(i + 1).padStart(2, "0")}`);
  return /* @__PURE__ */ jsxs("div", { className: "hrl-fecha__mes", children: [
    /* @__PURE__ */ jsxs("div", { className: "hrl-fecha__cabecera", children: [
      conAnterior ? /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-iconbtn", onClick: () => onVisible(sumarMeses(visible, -1)), "aria-label": "Mes anterior", children: /* @__PURE__ */ jsx(Icon, { name: "sh-chevron", size: 18, style: { transform: "rotate(180deg)" } }) }) : /* @__PURE__ */ jsx("span", { className: "hrl-fecha__hueco", "aria-hidden": "true" }),
      /* @__PURE__ */ jsxs("strong", { "aria-live": "polite", children: [
        MESES[mes - 1],
        " ",
        anio
      ] }),
      conSiguiente ? /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-iconbtn", onClick: () => onVisible(sumarMeses(visible, 1)), "aria-label": "Mes siguiente", children: /* @__PURE__ */ jsx(Icon, { name: "sh-chevron", size: 18 }) }) : /* @__PURE__ */ jsx("span", { className: "hrl-fecha__hueco", "aria-hidden": "true" })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "hrl-fecha__rejilla", role: "grid", "aria-label": `${MESES[mes - 1]} ${anio}`, ref: rejilla, onMouseLeave: () => onEncima(null), children: [
      /* @__PURE__ */ jsx("div", { role: "row", className: "hrl-fecha__fila", children: SEMANA.map(([corto, largo]) => /* @__PURE__ */ jsx("span", { role: "columnheader", className: "hrl-fecha__dia-semana", children: /* @__PURE__ */ jsx("abbr", { title: largo, children: corto }) }, corto)) }),
      Array.from({ length: Math.ceil((desfase + total) / 7) }, (_, semana) => /* @__PURE__ */ jsx("div", { role: "row", className: "hrl-fecha__fila", children: Array.from({ length: 7 }, (_2, c) => {
        const i = semana * 7 + c - desfase;
        if (i < 0 || i >= total) return /* @__PURE__ */ jsx("span", { role: "gridcell", className: "hrl-fecha__vacio" }, c);
        const iso = dias[i];
        const elegido = mode === "range" ? iso === desde || iso === hasta : iso === valor;
        const enTramo = mode === "range" && desde && hasta && iso > desde && iso < hasta;
        const deshabilitado = fuera(iso);
        return /* @__PURE__ */ jsx("span", { role: "gridcell", "aria-selected": elegido || enTramo || void 0, children: /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            "data-fecha": iso,
            className: [
              "hrl-fecha__dia",
              elegido && "hrl-fecha__dia--elegido",
              enTramo && "hrl-fecha__dia--tramo",
              iso === hoy && "hrl-fecha__dia--hoy"
            ].filter(Boolean).join(" "),
            tabIndex: (focoEnMes ? iso === foco : i === 0) ? 0 : -1,
            disabled: deshabilitado,
            "aria-label": `${nombreLargo(iso)}${iso === hoy ? ", hoy" : ""}`,
            "aria-current": iso === hoy ? "date" : void 0,
            onClick: () => elegir(iso),
            onKeyDown: (e) => tecla(e, iso),
            onFocus: () => onFoco(iso),
            onMouseEnter: () => onEncima(iso),
            children: Number(iso.slice(8, 10))
          }
        ) }, iso);
      }) }, semana))
    ] })
  ] });
}
function DatePicker({
  label = "Fecha",
  mode = "single",
  value,
  onChange,
  presets,
  min,
  max,
  today,
  placeholder,
  required = false,
  error,
  hint,
  id,
  disabled = false,
  labelHidden = false,
  maxDays,
  months = 1,
  customRange = false
}) {
  const hoy = today ?? hoyLocal();
  const base = useId();
  const idBoton = id ?? `${base}-boton`;
  const idError = error ? `${base}-error` : void 0;
  const idPista = hint ? `${base}-pista` : void 0;
  const boton = useRef(null);
  const telefono = useEsTelefono();
  const [abierto, setAbierto] = useState(false);
  const [provisional, setProvisional] = useState(null);
  const referencia = (mode === "range" ? value?.start : value) ?? hoy;
  const [visible, setVisible] = useState(inicioDeMes(referencia));
  const [foco, setFoco] = useState(referencia);
  const [encima, setEncima] = useState(null);
  const [personalizado, setPersonalizado] = useState(false);
  const dos = months === 2 && !telefono;
  const limite = mode === "range" ? maxDays : void 0;
  const atajos = useMemo(() => {
    if (presets === false) return [];
    return (presets ?? datePresets(mode, hoy)).map((p) => ({ ...p, value: typeof p.value === "function" ? p.value(hoy) : p.value })).filter((p) => !limite || p.value.end <= sumarDias(p.value.start, limite - 1));
  }, [presets, mode, hoy, limite]);
  const cotaMin = limite && provisional ? sumarDias(provisional, 1 - limite) : null;
  const cotaMax = limite && provisional ? sumarDias(provisional, limite - 1) : null;
  const minimo = cotaMin && (!min || cotaMin > min) ? cotaMin : min;
  const maximo = cotaMax && (!max || cotaMax < max) ? cotaMax : max;
  const abrir = () => {
    const ref = (mode === "range" ? value?.start : value) ?? hoy;
    const ultimo = (mode === "range" ? value?.end : null) ?? ref;
    setVisible(dos ? sumarMeses(inicioDeMes(ultimo), -1) : inicioDeMes(ref));
    setFoco(dos ? ultimo : ref);
    setProvisional(null);
    setEncima(null);
    setPersonalizado(Boolean(value?.start) && !atajoActivo);
    setAbierto(true);
  };
  const cerrar = () => {
    setAbierto(false);
    setProvisional(null);
    boton.current?.focus();
  };
  const elegir = (iso) => {
    if (mode !== "range") {
      onChange?.(iso);
      cerrar();
      return;
    }
    if (!provisional) {
      setProvisional(iso);
      return;
    }
    const [start, end] = [provisional, iso].sort();
    onChange?.({ start, end });
    cerrar();
  };
  const texto = mode === "range" ? value?.start ? `${formatearFecha(value.start)} \u2013 ${formatearFecha(value.end ?? value.start)}` : "" : formatearFecha(value);
  const vacio = placeholder ?? (mode === "range" ? "Elegir un rango" : "Elegir una fecha");
  const atajoActivo = atajos.find((a) => mode === "range" ? a.value.start === value?.start && a.value.end === value?.end : a.value === value);
  const conAtajoPropio = customRange && mode === "range" && atajos.length > 0;
  const conCalendario = !conAtajoPropio || personalizado;
  const vistos = dos ? [visible.slice(0, 7), sumarMeses(visible, 1).slice(0, 7)] : [visible.slice(0, 7)];
  const propsMes = {
    onVisible: setVisible,
    foco,
    onFoco: setFoco,
    elegir,
    valor: value,
    provisional,
    encima,
    onEncima: setEncima,
    mode,
    min: minimo,
    max: maximo,
    hoy,
    vistos
  };
  return /* @__PURE__ */ jsxs("div", { className: ["hrl-field", error && "hrl-field--error", disabled && "hrl-field--deshabilitado"].filter(Boolean).join(" "), children: [
    /* @__PURE__ */ jsxs("span", { id: `${base}-etiqueta`, className: labelHidden ? "hrl-oculto-visual" : "hrl-field__label", children: [
      label,
      required && /* @__PURE__ */ jsx("span", { className: "hrl-field__req", children: "*" })
    ] }),
    /* @__PURE__ */ jsxs(
      "button",
      {
        ref: boton,
        id: idBoton,
        type: "button",
        className: "hrl-field__wrap hrl-fecha__disparador",
        onClick: () => abierto ? cerrar() : abrir(),
        disabled,
        "aria-haspopup": "dialog",
        "aria-expanded": abierto,
        "aria-labelledby": `${base}-etiqueta ${idBoton}`,
        "aria-invalid": error ? true : void 0,
        "aria-describedby": [idError, idPista].filter(Boolean).join(" ") || void 0,
        children: [
          /* @__PURE__ */ jsx(Icon, { name: "sh-calendar", size: 17, style: { color: "var(--subtle-foreground)", flex: "0 0 auto" } }),
          /* @__PURE__ */ jsx("span", { className: texto ? "hrl-fecha__valor" : "hrl-fecha__valor hrl-fecha__valor--vacio", children: atajoActivo && mode === "range" ? customRange ? atajoActivo.label : `${atajoActivo.label} (${texto})` : texto || vacio })
        ]
      }
    ),
    error && /* @__PURE__ */ jsxs("span", { className: "hrl-field__error", id: idError, children: [
      /* @__PURE__ */ jsx(Icon, { name: "sh-crit", size: 15 }),
      error
    ] }),
    hint && /* @__PURE__ */ jsx("span", { className: "hrl-field__hint", id: idPista, children: hint }),
    abierto && /* @__PURE__ */ jsxs(Capa, { ancla: boton, onClose: cerrar, titulo: label, anchoMinimo: null, redibujo: conCalendario, className: "hrl-fecha", children: [
      atajos.length > 0 && /* @__PURE__ */ jsxs("div", { className: telefono ? "hrl-fecha__atajos hrl-fecha__atajos--fila" : "hrl-fecha__atajos", role: "group", "aria-label": "Atajos", children: [
        atajos.map((a) => /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: `hrl-chip${a === atajoActivo && !(conAtajoPropio && personalizado) ? " hrl-chip--activo" : ""}`,
            "aria-pressed": a === atajoActivo && !(conAtajoPropio && personalizado),
            onClick: () => {
              onChange?.(a.value);
              cerrar();
            },
            children: a.label
          },
          a.label
        )),
        conAtajoPropio && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: `hrl-chip${personalizado ? " hrl-chip--activo" : ""}`,
            "aria-pressed": personalizado,
            onClick: () => setPersonalizado(true),
            children: "Personalizado"
          }
        )
      ] }),
      conCalendario && /* @__PURE__ */ jsxs("div", { className: "hrl-fecha__panel", children: [
        /* @__PURE__ */ jsxs("div", { className: dos ? "hrl-fecha__meses" : void 0, children: [
          /* @__PURE__ */ jsx(Mes, { ...propsMes, visible, conSiguiente: !dos, autoFocus: true }),
          dos && /* @__PURE__ */ jsx(Mes, { ...propsMes, visible: sumarMeses(visible, 1), onVisible: (v) => setVisible(sumarMeses(v, -1)), conAnterior: false, autoFocus: true })
        ] }),
        /* @__PURE__ */ jsx("p", { className: "hrl-fecha__ayuda", "aria-live": "polite", children: mode === "range" ? provisional ? `Desde el ${formatearFecha(provisional)}: elija el \xFAltimo d\xEDa${limite ? ` (m\xE1ximo ${limite} d\xEDas)` : ""}.` : "Elija el primer d\xEDa del rango." : "Flechas para moverse, Intro para elegir." }),
        !required && (value && (mode !== "range" || value.start)) && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: "hrl-btn hrl-btn--enlace",
            onClick: () => {
              onChange?.(mode === "range" ? { start: null, end: null } : null);
              cerrar();
            },
            children: "Quitar la fecha"
          }
        )
      ] })
    ] })
  ] });
}
export {
  DatePicker,
  datePresets,
  formatearFecha
};
//# sourceMappingURL=DatePicker.js.map
