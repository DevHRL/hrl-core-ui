import { useEffect, useRef } from "react";
const CLAVE = "hrlCapa";
const CONSULTA = "(pointer: coarse), (max-width: 899px)";
const capas = [];
let actual = null;
let escuchando = false;
const leer = () => window.history.state?.[CLAVE] ?? null;
const escribir = (metodo, marca) => {
  window.history[metodo]({ ...window.history.state, [CLAVE]: marca }, "");
  actual = marca;
};
function reservar() {
  if ((actual?.nivel ?? 0) >= capas.length) return;
  if (!actual) escribir("replaceState", { serie: `${Date.now()}-${Math.random()}`, nivel: 0 });
  while (actual.nivel < capas.length) escribir("pushState", { serie: actual.serie, nivel: actual.nivel + 1 });
}
function alVolver() {
  const antes = actual;
  actual = leer();
  const retrocede = antes && actual && antes.serie === actual.serie && actual.nivel < antes.nivel;
  if (!retrocede) return;
  if (capas.length > actual.nivel) {
    while (capas.length > actual.nivel) capas.pop().cerrar();
  } else {
    window.history.back();
  }
}
function escuchar() {
  if (escuchando) return;
  escuchando = true;
  actual = leer();
  window.addEventListener("popstate", alVolver);
  window.addEventListener("hashchange", () => {
    actual = leer();
  });
}
function useBackClose(open, close) {
  const cerrar = useRef(close);
  cerrar.current = close;
  useEffect(() => {
    if (!open || !window.matchMedia?.(CONSULTA).matches) return void 0;
    escuchar();
    const capa = { cerrar: () => cerrar.current?.() };
    capas.push(capa);
    reservar();
    return () => {
      const i = capas.indexOf(capa);
      if (i >= 0) capas.splice(i, 1);
    };
  }, [open]);
}
if (typeof window !== "undefined" && window.history?.state?.[CLAVE]) escuchar();
export {
  useBackClose
};
//# sourceMappingURL=useBackClose.js.map
