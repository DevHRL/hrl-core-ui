import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { memo, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Sprite, Icon } from "./icons.js";
import { EmptyState } from "./EmptyState.js";
import { HrlLogo } from "./HrlLogo.js";
import { PageHeader } from "./PageHeader.js";
import { Tooltip } from "./Tooltip.js";
import { readTheme, applyTheme } from "./theme.js";
import { usePreferences, preferenceDefaults, INSTITUTIONAL } from "./preferences.js";
import { SegmentedControl } from "./SegmentedControl.js";
import { PalettePicker } from "./PalettePicker.js";
import { PALETTES } from "./palettes.js";
import { Switch } from "./Switch.js";
import { Button } from "./Button.js";
import { useExitAnimation } from "./useExitAnimation.js";
import { useBackClose } from "./useBackClose.js";
import { DropdownMenu } from "./DropdownMenu.js";
import { TabsPill, PAGE_TABS_ID } from "./PageTabs.js";
import { devolverFoco } from "./focus.js";
import { Input } from "./Input.js";
import { CommandPalette, filterCommands } from "./CommandPalette.js";
const TABS_NOTIF = ["Todas", "No le\xEDdas", "Archivadas"];
function MarcaPorDefecto({ brand }) {
  return /* @__PURE__ */ jsxs("span", { className: "hrl-marca", children: [
    /* @__PURE__ */ jsx("span", { className: "hrl-marca__escudo", children: /* @__PURE__ */ jsx(HrlLogo, { variant: "mark", width: 30 }) }),
    /* @__PURE__ */ jsxs("span", { className: "hrl-marca__textos", children: [
      /* @__PURE__ */ jsx("span", { className: "hrl-marca__hospital", children: "Hospital Regional de Loreto" }),
      brand && /* @__PURE__ */ jsx("span", { className: "hrl-marca__sistema", children: brand })
    ] })
  ] });
}
function iniciales(nombre) {
  if (!nombre) return "\xB7\xB7";
  const partes = nombre.trim().split(/\s+/).slice(0, 2);
  return partes.map((p) => p[0]?.toUpperCase() ?? "").join("") || "\xB7\xB7";
}
function agrupar(navItems) {
  const grupos = [];
  for (const item of navItems) {
    const titulo = item.group ?? "";
    let grupo = grupos.find((g) => g.title === titulo);
    if (!grupo) {
      grupo = { title: titulo, items: [] };
      grupos.push(grupo);
    }
    grupo.items.push(item);
  }
  return grupos;
}
function useGruposAbiertos(navItems, active, collapsibleGroups) {
  const grupoActivo = navItems.find((n) => n.id === active)?.group ?? null;
  const [abiertos, setAbiertos] = useState(() => new Set(grupoActivo ? [grupoActivo] : []));
  const [ultimoActivo, setUltimoActivo] = useState(grupoActivo);
  if (grupoActivo !== ultimoActivo) {
    setUltimoActivo(grupoActivo);
    if (grupoActivo && collapsibleGroups.includes(grupoActivo) && !abiertos.has(grupoActivo)) {
      setAbiertos(new Set(abiertos).add(grupoActivo));
    }
  }
  const alternar = useCallback((titulo) => {
    setAbiertos((prev) => {
      const sig = new Set(prev);
      if (sig.has(titulo)) sig.delete(titulo);
      else sig.add(titulo);
      return sig;
    });
  }, []);
  return [abiertos, alternar];
}
function filterNavItems(navItems, consulta) {
  return filterCommands(navItems, consulta);
}
function moverEntreModulos(e, campo) {
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  const nav = e.currentTarget;
  const modulos = [...nav.querySelectorAll(".hrl-nav-item")];
  const i = modulos.indexOf(document.activeElement);
  if (i < 0) return;
  e.preventDefault();
  if (e.key === "ArrowDown") modulos[Math.min(i + 1, modulos.length - 1)].focus();
  else if (i === 0) campo?.focus();
  else modulos[i - 1].focus();
}
function BuscadorMenu({ consulta, onConsulta, onElegirPrimero, onBajar, campoRef, placeholder, idNav }) {
  const alTeclear = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      onElegirPrimero();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      onBajar();
    } else if (e.key === "Escape" && consulta) {
      e.stopPropagation();
      onConsulta("");
    }
  };
  return /* @__PURE__ */ jsx("div", { className: "hrl-sidebar__buscar", role: "search", children: /* @__PURE__ */ jsxs("span", { className: "hrl-field__wrap hrl-sidebar__buscar-campo", children: [
    /* @__PURE__ */ jsx(Icon, { name: "sh-search", size: 17, className: "hrl-sidebar__buscar-lupa" }),
    /* @__PURE__ */ jsx(
      "input",
      {
        ref: campoRef,
        className: "hrl-field__input",
        type: "search",
        value: consulta,
        onChange: (e) => onConsulta(e.target.value),
        onKeyDown: alTeclear,
        placeholder,
        "aria-label": "Buscar en el men\xFA",
        "aria-controls": idNav,
        autoComplete: "off",
        spellCheck: false,
        enterKeyHint: "go"
      }
    ),
    consulta && /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        className: "hrl-sidebar__buscar-borrar",
        "aria-label": "Borrar la b\xFAsqueda",
        onClick: () => {
          onConsulta("");
          campoRef.current?.focus();
        },
        children: /* @__PURE__ */ jsx(Icon, { name: "sh-close", size: 16 })
      }
    )
  ] }) });
}
const SidebarNav = memo(function SidebarNav2({ navItems, active, onSelect, plegado, collapsibleGroups = [], buscando = false, campoRef, id }) {
  const [abiertos, alternar] = useGruposAbiertos(navItems, active, collapsibleGroups);
  const idBase = useId();
  return /* @__PURE__ */ jsx("nav", { className: "hrl-sidebar__nav", id, onKeyDown: buscando ? (e) => moverEntreModulos(e, campoRef?.current) : void 0, children: agrupar(navItems).map((sec, i) => {
    const desplegable = !plegado && !buscando && sec.title && collapsibleGroups.includes(sec.title);
    const abierto = !desplegable || abiertos.has(sec.title);
    const idLista = `${idBase}-g${i}`;
    return /* @__PURE__ */ jsxs("div", { className: `hrl-sidebar__group${desplegable ? " hrl-sidebar__group--desplegable" : ""}`, children: [
      desplegable ? /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          className: "hrl-sidebar__group-toggle",
          "aria-expanded": abierto,
          "aria-controls": idLista,
          onClick: () => alternar(sec.title),
          children: [
            /* @__PURE__ */ jsx("span", { className: "hrl-sidebar__group-label", children: sec.title }),
            /* @__PURE__ */ jsx(Icon, { name: "sh-chevron-down", size: 16, className: "hrl-sidebar__group-chevron" })
          ]
        }
      ) : sec.title && /* @__PURE__ */ jsx("div", { className: "hrl-sidebar__group-label", children: sec.title }),
      /* @__PURE__ */ jsx("div", { className: "hrl-sidebar__group-items", id: idLista, hidden: !abierto, children: sec.items.map((item) => {
        const Etiqueta = item.href ? "a" : "button";
        const boton = /* @__PURE__ */ jsxs(
          Etiqueta,
          {
            type: item.href ? void 0 : "button",
            href: item.href,
            className: `hrl-nav-item${item.id === active ? " hrl-nav-item--on" : ""}`,
            onClick: () => onSelect?.(item.id),
            "aria-current": item.id === active ? "page" : void 0,
            "aria-label": plegado ? item.label : void 0,
            children: [
              /* @__PURE__ */ jsx(Icon, { name: item.icon }),
              /* @__PURE__ */ jsx("span", { className: "hrl-nav-item__label", children: item.label }),
              item.badge != null && /* @__PURE__ */ jsx("span", { className: "hrl-nav-item__badge", children: item.badge })
            ]
          },
          item.id
        );
        return plegado ? /* @__PURE__ */ jsx(
          Tooltip,
          {
            as: "div",
            style: { display: "block", width: "100%" },
            focusable: false,
            placement: "right",
            title: item.label,
            children: boton
          },
          item.id
        ) : boton;
      }) })
    ] }, sec.title || `g-${i}`);
  }) });
});
const CabeceraMemo = memo(PageHeader);
function deslizarContenido(main, desde) {
  if (!main || !desde || typeof main.animate !== "function") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const estilo = getComputedStyle(main);
  const duracion = parseFloat(estilo.getPropertyValue("--hrl-menu-duracion")) || 280;
  const curva = estilo.getPropertyValue("--ease").trim() || "ease-out";
  main.getAnimations?.().forEach((a) => a.cancel());
  main.animate([{ transform: `translateX(${desde}px)` }, { transform: "none" }], { duration: duracion, easing: curva });
}
function NotificationsDrawer({ items, tab, onTab, onMarkAllRead, onClose, leaving }) {
  const noLeidas = items.filter((n) => n.unread).length;
  const conteos = { Todas: items.length, "No le\xEDdas": noLeidas, Archivadas: items.length - noLeidas };
  const visibles = items.filter((n) => tab === "Todas" ? true : tab === "No le\xEDdas" ? n.unread : !n.unread);
  return /* @__PURE__ */ jsxs(
    "aside",
    {
      className: `hrl-drawer hrl-drawer--notif${leaving ? " hrl-drawer--saliendo" : ""}`,
      role: "dialog",
      "aria-label": "Notificaciones",
      children: [
        /* @__PURE__ */ jsxs("div", { className: "hrl-drawer__head", children: [
          /* @__PURE__ */ jsx("h2", { children: "Notificaciones" }),
          /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-drawer__link", onClick: onMarkAllRead, disabled: !noLeidas, children: "Marcar le\xEDdas" }),
          /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-iconbtn", onClick: onClose, "aria-label": "Cerrar", children: /* @__PURE__ */ jsx(Icon, { name: "sh-close", size: 18 }) })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "hrl-drawer__tabs", children: TABS_NOTIF.map((t) => /* @__PURE__ */ jsxs("button", { type: "button", className: `hrl-tab${t === tab ? " hrl-tab--on" : ""}`, onClick: () => onTab(t), children: [
          t,
          /* @__PURE__ */ jsx("span", { className: "hrl-tab__count", children: conteos[t] })
        ] }, t)) }),
        /* @__PURE__ */ jsx("div", { className: "hrl-drawer__body", children: visibles.length === 0 ? /* @__PURE__ */ jsx(
          EmptyState,
          {
            icon: "sh-bell",
            tone: "var(--info)",
            title: "Sin notificaciones",
            body: "No hay avisos por ahora. Aqu\xED aparecer\xE1n los plazos que se acercan, los env\xEDos y las observaciones."
          }
        ) : visibles.map((n, i) => /* @__PURE__ */ jsxs(
          "div",
          {
            className: "hrl-notif-row",
            style: {
              display: "flex",
              /* De la escala (14 y 16/20 px en cómoda): la densidad compacta
                 también aprieta las notificaciones. */
              gap: "calc(var(--space-3) + 2px)",
              padding: "var(--space-4) calc(var(--space-4) + 4px)",
              borderBottom: "1px dashed var(--border)",
              background: n.unread ? "var(--info-soft)" : "transparent",
              animation: `hrl-rowIn .4s var(--ease) both`,
              animationDelay: `${i * 45}ms`
            },
            children: [
              /* @__PURE__ */ jsx(
                "span",
                {
                  style: {
                    width: 38,
                    height: 38,
                    flex: "0 0 auto",
                    borderRadius: "var(--radius-md)",
                    background: n.bg,
                    color: n.color,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  },
                  children: /* @__PURE__ */ jsx(Icon, { name: n.icon, size: 18 })
                }
              ),
              /* @__PURE__ */ jsxs("div", { style: { flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }, children: [
                /* @__PURE__ */ jsxs("p", { style: { margin: 0, fontSize: "var(--text-md)", lineHeight: "var(--leading-normal)" }, children: [
                  /* @__PURE__ */ jsx("strong", { style: { fontWeight: 700 }, children: n.title }),
                  " ",
                  n.body
                ] }),
                /* @__PURE__ */ jsx("span", { style: { fontSize: "var(--text-sm)", color: "var(--muted-foreground)" }, children: n.meta })
              ] }),
              n.unread && /* @__PURE__ */ jsx("span", { style: { width: 8, height: 8, borderRadius: "var(--radius-full)", background: "var(--info)", flex: "0 0 auto", marginTop: 6 } })
            ]
          },
          n.id
        )) }),
        /* @__PURE__ */ jsx("div", { className: "hrl-drawer__foot", children: /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-drawer__btn", onClick: onClose, children: "Cerrar" }) })
      ]
    }
  );
}
function InterruptorTema({ tema, onCambiar }) {
  const oscuro = tema === "oscuro";
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      className: `hrl-tema${oscuro ? " hrl-tema--on" : ""}`,
      onClick: () => onCambiar(oscuro ? "claro" : "oscuro"),
      role: "switch",
      "aria-checked": oscuro,
      children: [
        /* @__PURE__ */ jsxs("span", { className: "hrl-tema__texto", children: [
          /* @__PURE__ */ jsx("strong", { children: "Modo oscuro" }),
          /* @__PURE__ */ jsx("span", { children: oscuro ? "Activado" : "Desactivado" })
        ] }),
        /* @__PURE__ */ jsx("span", { className: "hrl-tema__palanca", "aria-hidden": "true", children: /* @__PURE__ */ jsx("span", { className: "hrl-tema__bolita" }) })
      ]
    }
  );
}
const CONTRASTES = [
  { value: "system", label: "Sistema", ariaLabel: "Como el sistema" },
  { value: "standard", label: "Est\xE1ndar" },
  { value: "high", label: "Alto" }
];
const NOMBRE_CONTRASTE = { system: "como el sistema", standard: "est\xE1ndar", high: "alto" };
const TAMANOS_TEXTO = [1, 1.15, 1.3, 1.5];
const DENSIDADES = [
  { value: "compact", label: "Compacta" },
  { value: "comfortable", label: "C\xF3moda" }
];
const porcentaje = (n) => `${Math.round(n * 100)} %`;
const BUSCAR_OPCION = {
  tema: "modo oscuro tema noche claro fondo negro",
  paleta: "paleta institucional instituci\xF3n marca de colores color tono verde agua esmeralda trebol tr\xE9bol bosque pino salvia lima oliva musgo",
  contraste: "contraste texto bordes marcados vista reflejos",
  texto: "tama\xF1o del texto letra grande agrandar fuente lupa",
  densidad: "densidad compacta c\xF3moda espacio filas aire",
  enlaces: "subrayar enlaces links v\xEDnculos"
};
const normalizarBusqueda = (t) => String(t ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
function Preferencias({ tema, onTema, prefs, onPrefs, onRestablecer, institutional }) {
  const [anuncio, setAnuncio] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const porDefecto = preferenceDefaults(institutional);
  const cambiado = Object.keys(porDefecto).some((k) => prefs[k] !== porDefecto[k]);
  const paletas = institutional ? [{ label: "Institucional", description: "La de la instituci\xF3n", ...institutional, value: INSTITUTIONAL }, ...PALETTES] : PALETTES;
  const palabras = normalizarBusqueda(busqueda).split(/\s+/).filter(Boolean);
  const ver = (clave) => palabras.every((p) => normalizarBusqueda(BUSCAR_OPCION[clave]).includes(p));
  const ninguna = !Object.keys(BUSCAR_OPCION).some(ver);
  const paleta = paletas.find((p) => p.value === prefs.palette) ?? paletas[0];
  return /* @__PURE__ */ jsxs("section", { className: "hrl-pref", "aria-labelledby": "hrl-pref-titulo", children: [
    /* @__PURE__ */ jsx("h2", { className: "hrl-pref__seccion", id: "hrl-pref-titulo", children: "Apariencia y accesibilidad" }),
    /* @__PURE__ */ jsx("div", { className: "hrl-pref__buscar", children: /* @__PURE__ */ jsx(Input, { label: "Buscar una opci\xF3n", labelHidden: true, placeholder: "Buscar: oscuro, letra, contraste\u2026", value: busqueda, onChange: setBusqueda }) }),
    ninguna && /* @__PURE__ */ jsxs("p", { className: "hrl-pref__ayuda", children: [
      "Ninguna opci\xF3n coincide con \xAB",
      busqueda,
      "\xBB."
    ] }),
    ver("tema") && /* @__PURE__ */ jsx(InterruptorTema, { tema, onCambiar: onTema }),
    ver("paleta") && /* @__PURE__ */ jsxs("div", { className: "hrl-pref__opcion", children: [
      /* @__PURE__ */ jsxs("p", { className: "hrl-pref__nombre", children: [
        "Paleta de colores ",
        /* @__PURE__ */ jsx("span", { className: "hrl-pref__valor", children: paleta.label })
      ] }),
      /* @__PURE__ */ jsxs("p", { className: "hrl-pref__ayuda", children: [
        paleta.description,
        ". Los colores de los estados (bien, atenci\xF3n, error) significan lo mismo en todas."
      ] }),
      /* @__PURE__ */ jsx(
        PalettePicker,
        {
          options: paletas,
          value: prefs.palette,
          onChange: (v) => {
            onPrefs({ palette: v });
            setAnuncio(`Paleta ${paletas.find((p) => p.value === v).label}`);
          }
        }
      )
    ] }),
    ver("contraste") && /* @__PURE__ */ jsxs("div", { className: "hrl-pref__opcion", children: [
      /* @__PURE__ */ jsx("p", { className: "hrl-pref__nombre", children: "Contraste" }),
      /* @__PURE__ */ jsx("p", { className: "hrl-pref__ayuda", children: "Texto y bordes m\xE1s marcados. \xDAtil con poca vista o con una pantalla con reflejos." }),
      /* @__PURE__ */ jsx(
        SegmentedControl,
        {
          label: "Contraste",
          options: CONTRASTES,
          value: prefs.contrast,
          onChange: (v) => {
            onPrefs({ contrast: v });
            setAnuncio(`Contraste ${NOMBRE_CONTRASTE[v]}`);
          }
        }
      )
    ] }),
    ver("texto") && /* @__PURE__ */ jsxs("div", { className: "hrl-pref__opcion", children: [
      /* @__PURE__ */ jsxs("p", { className: "hrl-pref__nombre", children: [
        "Tama\xF1o del texto ",
        /* @__PURE__ */ jsx("span", { className: "hrl-pref__valor", children: porcentaje(prefs.textScale) })
      ] }),
      /* @__PURE__ */ jsx("p", { className: "hrl-pref__ayuda", children: "Agranda el texto de toda la interfaz. Para agrandar tambi\xE9n los controles, use el zoom del navegador." }),
      /* @__PURE__ */ jsx(
        SegmentedControl,
        {
          label: "Tama\xF1o del texto",
          options: TAMANOS_TEXTO.map((n) => ({
            value: n,
            ariaLabel: `Texto al ${porcentaje(n)}`,
            /* Cada «A» se ve al tamaño que produce, sin importar el actual. */
            label: /* @__PURE__ */ jsx("span", { "aria-hidden": "true", style: { fontSize: `calc(var(--text-md, 14px) * ${n} / var(--hrl-escala-texto, 1))` }, children: "A" })
          })),
          value: prefs.textScale,
          onChange: (v) => {
            onPrefs({ textScale: v });
            setAnuncio(`Texto al ${porcentaje(v)}`);
          }
        }
      )
    ] }),
    ver("densidad") && /* @__PURE__ */ jsxs("div", { className: "hrl-pref__opcion", children: [
      /* @__PURE__ */ jsx("p", { className: "hrl-pref__nombre", children: "Densidad" }),
      /* @__PURE__ */ jsx("p", { className: "hrl-pref__ayuda", children: "Compacta muestra m\xE1s datos en una sola vista. C\xF3moda da m\xE1s aire a tarjetas, filas y controles. El texto no cambia." }),
      /* @__PURE__ */ jsx(
        SegmentedControl,
        {
          label: "Densidad",
          options: DENSIDADES,
          value: prefs.density,
          onChange: (v) => {
            onPrefs({ density: v });
            setAnuncio(v === "compact" ? "Densidad compacta" : "Densidad c\xF3moda");
          }
        }
      )
    ] }),
    ver("enlaces") && /* @__PURE__ */ jsx(
      Switch,
      {
        label: "Subrayar enlaces",
        description: prefs.underlineLinks ? "Los enlaces se subrayan" : "Los enlaces se distinguen por su color",
        checked: prefs.underlineLinks,
        onChange: (v) => {
          onPrefs({ underlineLinks: v });
          setAnuncio(v ? "Enlaces subrayados" : "Enlaces sin subrayar");
        }
      }
    ),
    cambiado && /* @__PURE__ */ jsx(
      Button,
      {
        tone: "link",
        className: "hrl-pref__restablecer",
        onClick: () => {
          onRestablecer();
          setAnuncio("Apariencia restablecida");
        },
        children: "Restablecer"
      }
    ),
    /* @__PURE__ */ jsx("p", { className: "hrl-oculto-visual", "aria-live": "polite", children: anuncio })
  ] });
}
function PreferencesDrawer({ onClose, leaving, tema, onTema, prefs, onPrefs, onRestablecer, institutional }) {
  return /* @__PURE__ */ jsxs(
    "aside",
    {
      className: `hrl-drawer hrl-drawer--profile${leaving ? " hrl-drawer--saliendo" : ""}`,
      role: "dialog",
      "aria-label": "Personalizaci\xF3n",
      children: [
        /* @__PURE__ */ jsxs("div", { className: "hrl-drawer__head", children: [
          /* @__PURE__ */ jsx("h2", { children: "Personalizaci\xF3n" }),
          /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-iconbtn", onClick: onClose, "aria-label": "Cerrar", children: /* @__PURE__ */ jsx(Icon, { name: "sh-close", size: 18 }) })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "hrl-perfil__cuerpo", children: /* @__PURE__ */ jsx(Preferencias, { tema, onTema, prefs, onPrefs, onRestablecer, institutional }) })
      ]
    }
  );
}
const ID_CONTENIDO = "contenido-principal";
const ANCHO_MOVIL = 899;
function AppShell({
  navItems = [],
  collapsibleGroups,
  active,
  onSelect,
  title,
  back,
  subtitle,
  breadcrumbs,
  date,
  actions,
  notice,
  banner,
  primaryAction,
  tabs,
  user,
  accountItems = [],
  logo,
  brand,
  themeKey,
  preferencesKey,
  institutionalPalette,
  notifications = [],
  onSignOut,
  panelLeaving,
  commands,
  commandsKey,
  mobileTabs,
  navSearch,
  children
}) {
  const [buscarOpen, setBuscarOpen] = useState(false);
  const [consultaMenu, setConsultaMenu] = useState("");
  const campoMenu = useRef(null);
  const idNav = useId();
  const [notifOpen, setNotifOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [tab, setTab] = useState("Todas");
  const [leidas, setLeidas] = useState({});
  const [plegado, setPlegado] = useState(() => localStorage.getItem("hrl_menu") === "plegado");
  const [menuMovil, setMenuMovil] = useState(false);
  const [tema, setTema] = useState(() => readTheme(themeKey));
  const [prefs, cambiarPrefs, restablecerPrefs] = usePreferences(preferencesKey ?? `${themeKey ?? "hrl_theme"}_prefs`, { institutional: institutionalPalette });
  useEffect(() => {
    applyTheme(tema, themeKey);
  }, [tema, themeKey]);
  const topbarRef = useRef(null);
  const mainRef = useRef(null);
  const inicioContenido = useRef(null);
  useLayoutEffect(() => {
    const main = mainRef.current;
    if (inicioContenido.current == null || !main) return;
    const desde = inicioContenido.current - main.getBoundingClientRect().left;
    inicioContenido.current = null;
    deslizarContenido(main, desde);
  }, [plegado]);
  useEffect(() => {
    const el = topbarRef.current;
    if (!el) return void 0;
    const medir = () => {
      document.documentElement.style.setProperty("--hrl-topbar-h", `${el.offsetHeight}px`);
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const abierto = notifOpen || prefsOpen;
  useEffect(() => {
    if (!menuMovil) return void 0;
    const alTeclear = (e) => {
      if (e.key === "Escape") setMenuMovil(false);
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [menuMovil]);
  const saltarAlContenido = (e) => {
    e.preventDefault();
    document.getElementById(ID_CONTENIDO)?.focus();
  };
  const disparador = useRef(null);
  const ocultar = useCallback(() => {
    setNotifOpen(false);
    setPrefsOpen(false);
    const el = disparador.current;
    disparador.current = null;
    if (el) requestAnimationFrame(() => devolverFoco(el));
  }, []);
  const { leaving, close } = useExitAnimation(ocultar);
  useBackClose(abierto, close);
  useBackClose(menuMovil, () => setMenuMovil(false));
  useEffect(() => {
    if (!abierto) return void 0;
    const alTeclear = (e) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [abierto, close]);
  const lista = notifications.map((n) => ({ ...n, unread: n.unread && !leidas[n.id] }));
  const noLeidas = lista.filter((n) => n.unread).length;
  const cambiarTema = (siguiente) => setTema(siguiente);
  const esEstrecha = () => typeof window !== "undefined" && window.matchMedia?.(`(max-width: ${ANCHO_MOVIL}px)`).matches;
  const alternarMenu = () => {
    if (esEstrecha()) {
      setMenuMovil((v) => !v);
      return;
    }
    inicioContenido.current = mainRef.current?.getBoundingClientRect().left ?? null;
    setPlegado((v) => {
      localStorage.setItem("hrl_menu", v ? "desplegado" : "plegado");
      return !v;
    });
  };
  const alElegir = useCallback(
    (id) => {
      setMenuMovil(false);
      setConsultaMenu("");
      onSelect?.(id);
    },
    [onSelect]
  );
  const conBuscadorMenu = Boolean(navSearch);
  const buscandoEnMenu = conBuscadorMenu && consultaMenu.trim() !== "";
  const modulosVisibles = useMemo(
    () => buscandoEnMenu ? filterNavItems(navItems, consultaMenu) : navItems,
    [buscandoEnMenu, navItems, consultaMenu]
  );
  const elegirPrimero = () => {
    const primero = modulosVisibles[0];
    if (!buscandoEnMenu || !primero) return;
    if (primero.href && !onSelect) {
      window.location.assign(primero.href);
      return;
    }
    alElegir(primero.id);
  };
  const bajarAlPrimero = () => {
    document.getElementById(idNav)?.querySelector(".hrl-nav-item")?.focus();
  };
  const enfocarAlDesplegar = useRef(false);
  useEffect(() => {
    if (!plegado && enfocarAlDesplegar.current) {
      enfocarAlDesplegar.current = false;
      campoMenu.current?.focus();
    }
  }, [plegado]);
  const abrirPreferencias = (el) => {
    disparador.current = el ?? null;
    setMenuMovil(false);
    setPrefsOpen(true);
    setNotifOpen(false);
  };
  const conBusqueda = Boolean(commands);
  useEffect(() => {
    if (!conBusqueda) return void 0;
    const atajo = (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMenuMovil(false);
        setBuscarOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", atajo);
    return () => window.removeEventListener("keydown", atajo);
  }, [conBusqueda]);
  const comandos = useMemo(() => {
    if (!conBusqueda) return [];
    const pantallas = navItems.map((n) => ({
      id: `pantalla:${n.id}`,
      label: n.label,
      group: n.group ? `Ir a: ${n.group}` : "Ir a",
      icon: n.icon,
      keywords: n.keywords,
      onSelect: () => {
        if (n.href && !onSelect) window.location.assign(n.href);
        else alElegir(n.id);
      }
    }));
    const propios = Array.isArray(commands) ? commands : [];
    const personalizar = {
      id: "kit:personalizar",
      label: "Abrir la personalizaci\xF3n",
      group: "Apariencia",
      icon: "sh-gear",
      keywords: "modo oscuro tema paleta colores contraste tama\xF1o texto letra densidad enlaces",
      onSelect: () => abrirPreferencias(null)
    };
    return [...pantallas, ...propios, personalizar];
  }, [conBusqueda, navItems, commands, alElegir, onSelect]);
  const pestanasMovil = useMemo(
    () => (mobileTabs ?? []).map((id) => navItems.find((n) => n.id === id)).filter(Boolean).slice(0, conBusqueda ? 3 : 4),
    [mobileTabs, navItems, conBusqueda]
  );
  const accionesCabecera = useMemo(
    () => banner?.actions || actions ? /* @__PURE__ */ jsxs(Fragment, { children: [
      banner?.actions,
      actions
    ] }) : null,
    [banner, actions]
  );
  const marca = logo === void 0 ? /* @__PURE__ */ jsx(MarcaPorDefecto, { brand }) : logo;
  const nombreCuenta = user?.name ?? "Sin sesi\xF3n";
  const detalleCuenta = user?.role ?? user?.email;
  const detalleCompleto = [user?.role, user?.email].filter(Boolean).join(". ") || nombreCuenta;
  const datosPerfil = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { className: "hrl-cuenta__avatar", "aria-hidden": "true", children: user?.avatar ? /* @__PURE__ */ jsx("img", { className: "hrl-avatar__foto", src: user.avatar, alt: "" }) : iniciales(user?.name) }),
    /* @__PURE__ */ jsxs("span", { className: "hrl-cuenta__textos", children: [
      /* @__PURE__ */ jsx("span", { className: "hrl-cuenta__nombre", children: nombreCuenta }),
      detalleCuenta && /* @__PURE__ */ jsx("span", { className: "hrl-cuenta__detalle", children: detalleCuenta })
    ] })
  ] });
  const perfil = accountItems.length && !plegado ? /* @__PURE__ */ jsx("span", { className: "hrl-cuenta__perfil", children: datosPerfil }) : /* @__PURE__ */ jsx(Tooltip, { as: "span", focusable: false, placement: plegado ? "right" : "top", title: nombreCuenta, body: detalleCompleto, style: { minWidth: 0, flex: plegado ? void 0 : 1, gap: "inherit" }, children: datosPerfil });
  const vistas = tabs?.items?.length > 1;
  return /* @__PURE__ */ jsxs("div", { className: "hrl-nuevo", children: [
    /* @__PURE__ */ jsx(Sprite, {}),
    /* @__PURE__ */ jsx("a", { className: "hrl-saltar", href: `#${ID_CONTENIDO}`, onClick: saltarAlContenido, children: "Saltar al contenido" }),
    /* @__PURE__ */ jsxs("div", { className: `hrl-shell${plegado ? " hrl-shell--plegado" : ""}${menuMovil ? " hrl-shell--menu-abierto" : ""}${pestanasMovil.length ? " hrl-shell--con-pestanas" : ""}`, children: [
      /* @__PURE__ */ jsxs("aside", { className: "hrl-sidebar", "aria-label": "Men\xFA principal", children: [
        marca && /* @__PURE__ */ jsx("div", { className: "hrl-sidebar__logo", children: marca }),
        conBuscadorMenu && /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(
            BuscadorMenu,
            {
              consulta: consultaMenu,
              onConsulta: setConsultaMenu,
              onElegirPrimero: elegirPrimero,
              onBajar: bajarAlPrimero,
              campoRef: campoMenu,
              placeholder: navSearch?.placeholder ?? "Buscar un m\xF3dulo",
              idNav
            }
          ),
          /* @__PURE__ */ jsx("div", { className: "hrl-sidebar__buscar-plegado", children: /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              className: "hrl-nav-item",
              "aria-label": "Buscar en el men\xFA",
              onClick: () => {
                enfocarAlDesplegar.current = true;
                alternarMenu();
              },
              children: /* @__PURE__ */ jsx(Icon, { name: "sh-search" })
            }
          ) }),
          /* @__PURE__ */ jsx("p", { className: "hrl-oculto-visual", "aria-live": "polite", children: !buscandoEnMenu ? "" : modulosVisibles.length === 1 ? "Un m\xF3dulo coincide" : modulosVisibles.length ? `${modulosVisibles.length} m\xF3dulos coinciden` : "Ning\xFAn m\xF3dulo coincide" })
        ] }),
        buscandoEnMenu && !modulosVisibles.length && /* @__PURE__ */ jsxs("div", { className: "hrl-sidebar__vacio", children: [
          /* @__PURE__ */ jsx("p", { children: "Ning\xFAn m\xF3dulo se llama as\xED." }),
          conBusqueda && /* @__PURE__ */ jsx(
            Button,
            {
              tone: "ghost",
              size: "sm",
              icon: "sh-search",
              onClick: () => {
                setMenuMovil(false);
                setBuscarOpen(true);
              },
              children: "Buscar en todo el sistema"
            }
          )
        ] }),
        /* @__PURE__ */ jsx(SidebarNav, { navItems: modulosVisibles, active, onSelect: alElegir, plegado, collapsibleGroups, buscando: buscandoEnMenu, campoRef: campoMenu, id: idNav }),
        user && /* @__PURE__ */ jsxs("div", { className: "hrl-sidebar__pie", children: [
          accountItems.length ? /* @__PURE__ */ jsx("div", { className: "hrl-cuenta-caja", children: /* @__PURE__ */ jsx(
            DropdownMenu,
            {
              label: `Cuenta de ${nombreCuenta}`,
              align: "left",
              items: accountItems,
              trigger: /* @__PURE__ */ jsxs("button", { type: "button", className: "hrl-cuenta hrl-cuenta--menu", "aria-label": `Cuenta de ${nombreCuenta}: cambiar de \xE1mbito`, children: [
                perfil,
                /* @__PURE__ */ jsx(Icon, { name: "sh-chevron-down", size: 16, className: "hrl-cuenta__mas" })
              ] })
            }
          ) }) : /* @__PURE__ */ jsx("div", { className: "hrl-cuenta", children: perfil }),
          onSignOut && /* @__PURE__ */ jsx(Tooltip, { title: "Cerrar sesi\xF3n", body: "Sale del sistema en este equipo. Lo que no se envi\xF3 queda guardado como borrador.", focusable: false, children: /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-iconbtn hrl-salir", onClick: onSignOut, "aria-label": "Cerrar sesi\xF3n", children: /* @__PURE__ */ jsx(Icon, { name: "sh-logout", size: 19 }) }) })
        ] })
      ] }),
      menuMovil && /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-sidebar__velo", onClick: () => setMenuMovil(false), "aria-label": "Cerrar el men\xFA" }),
      /* @__PURE__ */ jsxs("div", { className: "hrl-main", ref: mainRef, children: [
        /* @__PURE__ */ jsx("header", { className: "hrl-topbar", ref: topbarRef, children: /* @__PURE__ */ jsxs("div", { className: "hrl-topbar__row", children: [
          /* @__PURE__ */ jsxs("div", { className: "hrl-topbar__inicio", children: [
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                className: `hrl-barra-boton hrl-plegar${plegado ? " hrl-plegar--plegado" : ""}`,
                onClick: alternarMenu,
                "aria-label": menuMovil ? "Cerrar el men\xFA" : plegado ? "Mostrar el men\xFA lateral" : "Replegar el men\xFA lateral",
                "aria-expanded": menuMovil || !plegado,
                children: /* @__PURE__ */ jsx(Icon, { name: "sh-sidebar-collapse", size: 19 })
              }
            ),
            primaryAction && /* @__PURE__ */ jsx(Tooltip, { title: primaryAction.label, body: primaryAction.description ?? primaryAction.label, focusable: false, children: /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-barra-boton hrl-barra-boton--primario", onClick: primaryAction.onClick, "aria-label": primaryAction.label, children: /* @__PURE__ */ jsx(Icon, { name: primaryAction.icon ?? "sh-plus", size: 20 }) }) })
          ] }),
          vistas ? /* @__PURE__ */ jsx(
            TabsPill,
            {
              items: tabs.items.map((v) => ({ key: v.id, label: v.label, href: v.href })),
              active: tabs.active,
              onSelect: tabs.onSelect,
              label: tabs.label ?? "Vistas de la secci\xF3n",
              current: "page"
            }
          ) : /* @__PURE__ */ jsx("div", { className: "hrl-topbar__centro", id: PAGE_TABS_ID }),
          /* @__PURE__ */ jsxs("div", { className: "hrl-topbar__fin", children: [
            /* @__PURE__ */ jsx("div", { className: "hrl-topbar__acciones", id: "hrl-acciones-modulo" }),
            conBusqueda && /* @__PURE__ */ jsxs(
              "button",
              {
                type: "button",
                className: `hrl-barra-boton hrl-buscar${buscarOpen ? " hrl-bell--on" : ""}`,
                onClick: () => setBuscarOpen(true),
                "aria-label": "Buscar",
                "aria-keyshortcuts": "Control+K Meta+K",
                children: [
                  /* @__PURE__ */ jsx(Icon, { name: "sh-search", size: 19 }),
                  /* @__PURE__ */ jsx("span", { className: "hrl-buscar__texto", "aria-hidden": "true", children: "Buscar" }),
                  /* @__PURE__ */ jsx("kbd", { className: "hrl-buscar__atajo", "aria-hidden": "true", children: "Ctrl K" })
                ]
              }
            ),
            /* @__PURE__ */ jsx(
              Tooltip,
              {
                title: "Notificaciones",
                body: noLeidas ? `${noLeidas} sin leer: plazos, env\xEDos y observaciones de ahora.` : "Plazos, env\xEDos y observaciones de ahora.",
                focusable: false,
                children: /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    className: `hrl-barra-boton hrl-bell${notifOpen ? " hrl-bell--on" : ""}`,
                    onClick: (e) => {
                      disparador.current = e.currentTarget;
                      setNotifOpen((v) => !v);
                      setPrefsOpen(false);
                    },
                    "aria-label": `Notificaciones${noLeidas ? `: ${noLeidas} sin leer` : ""}`,
                    children: [
                      /* @__PURE__ */ jsx(Icon, { name: "sh-bell", size: 19 }),
                      noLeidas > 0 && /* @__PURE__ */ jsx("span", { className: "hrl-bell__badge", children: noLeidas })
                    ]
                  }
                )
              }
            ),
            /* @__PURE__ */ jsx(Tooltip, { title: "Personalizaci\xF3n", body: "Modo oscuro, paleta de colores, contraste, tama\xF1o del texto y subrayado de enlaces.", focusable: false, children: /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                className: `hrl-barra-boton${prefsOpen ? " hrl-bell--on" : ""}`,
                onClick: (e) => abrirPreferencias(e.currentTarget),
                "aria-label": "Personalizaci\xF3n",
                children: /* @__PURE__ */ jsx(Icon, { name: "sh-gear", size: 19 })
              }
            ) })
          ] })
        ] }) }),
        /* @__PURE__ */ jsxs("main", { id: ID_CONTENIDO, tabIndex: -1, className: `hrl-content${panelLeaving ? " hrl-content--saliendo" : ""}`, children: [
          title && /* @__PURE__ */ jsx(
            CabeceraMemo,
            {
              title,
              back,
              description: subtitle,
              breadcrumbs,
              date,
              clock: banner?.clock,
              status: banner?.status,
              actions: accionesCabecera
            }
          ),
          notice && /* @__PURE__ */ jsx("div", { className: "hrl-aviso-pagina", children: notice }),
          children
        ] })
      ] }),
      pestanasMovil.length > 0 && /* @__PURE__ */ jsxs("nav", { className: "hrl-pestanas-movil", "aria-label": "Accesos r\xE1pidos", children: [
        pestanasMovil.map((n) => {
          const Etiqueta = n.href ? "a" : "button";
          return /* @__PURE__ */ jsxs(
            Etiqueta,
            {
              type: n.href ? void 0 : "button",
              href: n.href,
              className: `hrl-pestanas-movil__item${n.id === active ? " hrl-pestanas-movil__item--on" : ""}`,
              "aria-current": n.id === active ? "page" : void 0,
              onClick: () => alElegir(n.id),
              children: [
                /* @__PURE__ */ jsx(Icon, { name: n.icon, size: 21 }),
                /* @__PURE__ */ jsx("span", { children: n.shortLabel ?? n.label }),
                n.badge != null && /* @__PURE__ */ jsx("span", { className: "hrl-pestanas-movil__badge", children: n.badge })
              ]
            },
            n.id
          );
        }),
        conBusqueda && /* @__PURE__ */ jsxs("button", { type: "button", className: "hrl-pestanas-movil__item", onClick: () => setBuscarOpen(true), children: [
          /* @__PURE__ */ jsx(Icon, { name: "sh-search", size: 21 }),
          /* @__PURE__ */ jsx("span", { children: "Buscar" })
        ] }),
        /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            className: `hrl-pestanas-movil__item${menuMovil ? " hrl-pestanas-movil__item--on" : ""}`,
            onClick: () => setMenuMovil((v) => !v),
            "aria-expanded": menuMovil,
            children: [
              /* @__PURE__ */ jsx(Icon, { name: "sh-more", size: 21 }),
              /* @__PURE__ */ jsx("span", { children: "Men\xFA" })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsx(CommandPalette, { open: buscarOpen, onClose: () => setBuscarOpen(false), items: comandos, recentKey: commandsKey ?? `${themeKey ?? "hrl_theme"}_recientes` }),
      abierto && /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          className: `hrl-overlay${leaving ? " hrl-overlay--saliendo" : ""}`,
          onClick: close,
          "aria-label": "Cerrar panel"
        }
      ),
      notifOpen && /* @__PURE__ */ jsx(
        NotificationsDrawer,
        {
          items: lista,
          tab,
          onTab: setTab,
          onMarkAllRead: () => setLeidas(Object.fromEntries(notifications.map((n) => [n.id, true]))),
          onClose: close,
          leaving
        }
      ),
      prefsOpen && /* @__PURE__ */ jsx(
        PreferencesDrawer,
        {
          onClose: close,
          leaving,
          tema,
          onTema: cambiarTema,
          prefs,
          onPrefs: cambiarPrefs,
          onRestablecer: restablecerPrefs,
          institutional: institutionalPalette
        }
      )
    ] })
  ] });
}
export {
  AppShell,
  ID_CONTENIDO,
  filterNavItems
};
//# sourceMappingURL=AppShell.js.map
