import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./icons.js";
import { EXIT_MS } from "./useExitAnimation.js";
const TONOS = {
  success: { icono: "sh-ok", rol: "status", duracion: 3600 },
  info: { icono: "sh-info", rol: "status", duracion: 3600 },
  warning: { icono: "sh-warn", rol: "status", duracion: 5e3 },
  error: { icono: "sh-crit", rol: "alert", duracion: 7e3 }
};
const VISIBLES = 3;
let avisos = [];
let siguienteId = 1;
const oyentes = /* @__PURE__ */ new Set();
const temporizadores = /* @__PURE__ */ new Map();
function publicar(lista) {
  avisos = lista;
  oyentes.forEach((f) => f(avisos));
}
function quitar(id) {
  clearTimeout(temporizadores.get(id));
  temporizadores.delete(id);
  if (!avisos.some((a) => a.id === id && !a.saliendo)) return;
  publicar(avisos.map((a) => a.id === id ? { ...a, saliendo: true } : a));
  setTimeout(() => publicar(avisos.filter((a) => a.id !== id)), EXIT_MS);
}
function mostrar(tone, title, { description, id, duration } = {}) {
  const clave = id ?? `aviso-${siguienteId++}`;
  const aviso = { id: clave, tone, title, description, saliendo: false };
  const existe = avisos.some((a) => a.id === clave);
  let lista = existe ? avisos.map((a) => a.id === clave ? aviso : a) : [...avisos, aviso];
  const vivos = lista.filter((a) => !a.saliendo);
  if (vivos.length > VISIBLES) {
    const sobran = new Set(vivos.slice(0, vivos.length - VISIBLES).map((a) => a.id));
    lista = lista.filter((a) => !sobran.has(a.id));
    sobran.forEach((s) => {
      clearTimeout(temporizadores.get(s));
      temporizadores.delete(s);
    });
  }
  publicar(lista);
  clearTimeout(temporizadores.get(clave));
  const ms = duration ?? TONOS[tone].duracion;
  if (ms !== Infinity) temporizadores.set(clave, setTimeout(() => quitar(clave), Math.max(0, ms - EXIT_MS)));
  return clave;
}
const toast = {
  success: (title, opciones) => mostrar("success", title, opciones),
  error: (title, opciones) => mostrar("error", title, opciones),
  info: (title, opciones) => mostrar("info", title, opciones),
  warning: (title, opciones) => mostrar("warning", title, opciones),
  /* Sin id, cierra todos. */
  dismiss: (id) => id == null ? avisos.forEach((a) => quitar(a.id)) : quitar(id)
};
function ToastHost() {
  const [lista, setLista] = useState(avisos);
  useEffect(() => {
    oyentes.add(setLista);
    setLista(avisos);
    return () => oyentes.delete(setLista);
  }, []);
  if (typeof document === "undefined") return null;
  return createPortal(
    /* @__PURE__ */ jsx("div", { className: "hrl-portal hrl-avisos", "aria-live": "polite", children: lista.map((a) => {
      const tono = TONOS[a.tone] ?? TONOS.info;
      return /* @__PURE__ */ jsxs(
        "div",
        {
          role: tono.rol,
          className: `hrl-avisos__item hrl-avisos__item--${a.tone}${a.saliendo ? " hrl-avisos__item--saliendo" : ""}`,
          children: [
            /* @__PURE__ */ jsx(Icon, { name: tono.icono, size: 18, className: "hrl-avisos__icono" }),
            /* @__PURE__ */ jsxs("div", { className: "hrl-avisos__texto", children: [
              /* @__PURE__ */ jsx("span", { className: "hrl-avisos__titulo", children: a.title }),
              a.description && /* @__PURE__ */ jsx("span", { className: "hrl-avisos__desc", children: a.description })
            ] }),
            /* @__PURE__ */ jsx("button", { type: "button", className: "hrl-avisos__cerrar", "aria-label": "Cerrar aviso", onClick: () => quitar(a.id), children: /* @__PURE__ */ jsx(Icon, { name: "sh-close", size: 14 }) })
          ]
        },
        a.id
      );
    }) }),
    document.body
  );
}
export {
  ToastHost,
  toast
};
//# sourceMappingURL=ToastHost.js.map
