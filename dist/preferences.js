import { useCallback, useEffect, useState } from "react";
import { PALETTES } from "./palettes.js";
const PREFERENCE_DEFAULTS = Object.freeze({ contrast: "system", textScale: 1, underlineLinks: false, density: "compact", palette: "teal" });
const PREFERENCE_OPTIONS = Object.freeze({
  contrast: Object.freeze(["system", "standard", "high"]),
  textScale: Object.freeze([1, 1.15, 1.3, 1.5]),
  underlineLinks: Object.freeze([false, true]),
  density: Object.freeze(["compact", "comfortable"]),
  palette: Object.freeze(PALETTES.map((p) => p.value))
});
const INSTITUTIONAL = "institutional";
function preferenceDefaults(institutional) {
  return institutional ? { ...PREFERENCE_DEFAULTS, palette: INSTITUTIONAL } : PREFERENCE_DEFAULTS;
}
const CONSULTA_CONTRASTE = "(prefers-contrast: more)";
function validar(crudo, institutional) {
  const p = { ...preferenceDefaults(institutional) };
  if (crudo && typeof crudo === "object") {
    for (const clave of Object.keys(PREFERENCE_DEFAULTS)) {
      if (PREFERENCE_OPTIONS[clave].includes(crudo[clave])) p[clave] = crudo[clave];
    }
    if (institutional && crudo.palette === INSTITUTIONAL) p.palette = INSTITUTIONAL;
  }
  return p;
}
function readPreferences(key, { institutional } = {}) {
  try {
    const crudo = JSON.parse(localStorage.getItem(key) ?? "null");
    if (institutional && crudo?.palette === PREFERENCE_DEFAULTS.palette && !crudo.institutional) crudo.palette = INSTITUTIONAL;
    return validar(crudo, institutional);
  } catch {
    return { ...preferenceDefaults(institutional) };
  }
}
function contrasteDelSistema() {
  return typeof window !== "undefined" && window.matchMedia?.(CONSULTA_CONTRASTE).matches;
}
function resolveContrast(prefs) {
  if (prefs.contrast === "high") return "high";
  if (prefs.contrast === "standard") return "standard";
  return contrasteDelSistema() ? "high" : "standard";
}
function applyPreferences(prefs, key, { institutional } = {}) {
  const p = validar(prefs, institutional);
  const raiz = document.documentElement;
  raiz.dataset.contrasteHrl = resolveContrast(p) === "high" ? "alto" : "estandar";
  raiz.dataset.enlacesHrl = p.underlineLinks ? "si" : "no";
  raiz.dataset.densidadHrl = p.density === "compact" ? "compacta" : "normal";
  const deLaInstitucion = p.palette === INSTITUTIONAL;
  const paleta = PALETTES.find((o) => o.value === (deLaInstitucion ? institutional.base : p.palette));
  raiz.dataset.paletaHrl = paleta?.css ?? "institucional";
  if (deLaInstitucion) raiz.dataset.institucionalHrl = "si";
  else delete raiz.dataset.institucionalHrl;
  raiz.style.setProperty("--hrl-escala-texto", String(p.textScale));
  if (key) {
    try {
      localStorage.setItem(key, JSON.stringify(institutional ? { ...p, institutional: true } : p));
    } catch {
    }
  }
  return p;
}
function usePreferences(key, { institutional } = {}) {
  const hay = !!institutional;
  const base = institutional?.base;
  const [prefs, setPrefs] = useState(() => readPreferences(key, { institutional }));
  const [habia, setHabia] = useState(hay);
  if (habia !== hay) {
    setHabia(hay);
    setPrefs(readPreferences(key, { institutional }));
  }
  useEffect(() => {
    const opciones = { institutional: hay ? { base } : void 0 };
    applyPreferences(prefs, key, opciones);
    if (prefs.contrast !== "system" || !window.matchMedia) return void 0;
    const consulta = window.matchMedia(CONSULTA_CONTRASTE);
    const alCambiar = () => applyPreferences(prefs, void 0, opciones);
    consulta.addEventListener?.("change", alCambiar);
    return () => consulta.removeEventListener?.("change", alCambiar);
  }, [prefs, key, hay, base]);
  const cambiar = useCallback((parcial) => setPrefs((p) => validar({ ...p, ...parcial }, hay)), [hay]);
  const restablecer = useCallback(() => setPrefs({ ...preferenceDefaults(hay) }), [hay]);
  return [prefs, cambiar, restablecer];
}
export {
  INSTITUTIONAL,
  PREFERENCE_DEFAULTS,
  PREFERENCE_OPTIONS,
  applyPreferences,
  preferenceDefaults,
  readPreferences,
  resolveContrast,
  usePreferences
};
//# sourceMappingURL=preferences.js.map
