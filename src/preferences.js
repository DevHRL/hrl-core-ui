import { useCallback, useEffect, useState } from 'react';
import { PALETTES } from './palettes.js';

/* Preferencias de lectura: contraste, tamaño del texto y subrayado de los
   enlaces. Complementan los ajustes del propio equipo (zoom del navegador,
   tema y contraste del sistema operativo), no los reemplazan: el contraste
   arranca en «Como el sistema» y sigue sus cambios en vivo.

   Se resuelven aquí y se escriben en <html> ya resueltas; el CSS (tokens.css)
   solo mira los atributos:

     contrast        'system' | 'standard' | 'high'  → data-contraste-hrl="estandar|alto"
     textScale       1 | 1.15 | 1.3 | 1.5            → --hrl-escala-texto
     underlineLinks  false | true                    → data-enlaces-hrl="no|si"
     density         'compact' | 'comfortable'       → data-densidad-hrl="compacta|normal"
                     (compacta por defecto desde 2.1.0; «normal» es el aspecto de 2.0.0)
     palette         'teal' | 'emerald' | …  (PALETTES)  → data-paleta-hrl="agua|esmeralda|…"

   Paleta de la institución (2.9.0). Un sistema con marca propia la pasa como
   `institutional` y pasa a ser la primera opción y el punto de partida:

     { label, description, swatch, base }
       base  una de PALETTES (`'emerald'`): la institución usa esa paleta tal cual.
             Sin `base`, sus colores los pone el sistema en su propia hoja, sobre
             data-paleta-hrl="institucional" (el kit no trae bloque para ella: lo
             que no defina es el verde agua).

   Mientras rige, <html> lleva data-institucional-hrl="si": quien elige «Verde agua»
   ve el verde agua, aunque la institución use la misma paleta con otro menú.

   En <html>, como el tema, para alcanzar lo que se monta por portal en
   document.body. Se guardan en localStorage bajo la clave que pase el sistema
   (no del kit: cada sistema recuerda lo suyo), y todo acceso va en try/catch:
   en modo privado se aplican en la sesión y no se recuerdan. */

export const PREFERENCE_DEFAULTS = Object.freeze({ contrast: 'system', textScale: 1, underlineLinks: false, density: 'compact', palette: 'teal' });

export const PREFERENCE_OPTIONS = Object.freeze({
  contrast: Object.freeze(['system', 'standard', 'high']),
  textScale: Object.freeze([1, 1.15, 1.3, 1.5]),
  underlineLinks: Object.freeze([false, true]),
  density: Object.freeze(['compact', 'comfortable']),
  palette: Object.freeze(PALETTES.map((p) => p.value)),
});

export const INSTITUTIONAL = 'institutional';

/* Los valores por defecto, con la paleta de la institución si la hay. */
export function preferenceDefaults(institutional) {
  return institutional ? { ...PREFERENCE_DEFAULTS, palette: INSTITUTIONAL } : PREFERENCE_DEFAULTS;
}

const CONSULTA_CONTRASTE = '(prefers-contrast: more)';

/* Cada opción se valida por separado: un valor desconocido vuelve a su valor
   por defecto, no arrastra a las demás. */
function validar(crudo, institutional) {
  const p = { ...preferenceDefaults(institutional) };
  if (crudo && typeof crudo === 'object') {
    for (const clave of Object.keys(PREFERENCE_DEFAULTS)) {
      if (PREFERENCE_OPTIONS[clave].includes(crudo[clave])) p[clave] = crudo[clave];
    }
    if (institutional && crudo.palette === INSTITUTIONAL) p.palette = INSTITUTIONAL;
  }
  return p;
}

export function readPreferences(key, { institutional } = {}) {
  try {
    const crudo = JSON.parse(localStorage.getItem(key) ?? 'null');
    /* Antes de que hubiera paleta de la institución, «teal» se guardaba solo, sin
       que nadie lo eligiera: no cuenta como elección. */
    if (institutional && crudo?.palette === PREFERENCE_DEFAULTS.palette && !crudo.institutional) crudo.palette = INSTITUTIONAL;
    return validar(crudo, institutional);
  } catch {
    // JSON roto o almacenamiento bloqueado: los valores por defecto.
    return { ...preferenceDefaults(institutional) };
  }
}

function contrasteDelSistema() {
  return typeof window !== 'undefined' && window.matchMedia?.(CONSULTA_CONTRASTE).matches;
}

/* El contraste que de verdad se aplica, con «Como el sistema» ya resuelto. */
export function resolveContrast(prefs) {
  if (prefs.contrast === 'high') return 'high';
  if (prefs.contrast === 'standard') return 'standard';
  return contrasteDelSistema() ? 'high' : 'standard';
}

/* Aplica en <html> y, si se pasa la clave, recuerda. Se puede llamar antes del
   primer render (main.jsx) para que no destelle el contraste equivocado. */
export function applyPreferences(prefs, key, { institutional } = {}) {
  const p = validar(prefs, institutional);
  const raiz = document.documentElement;
  raiz.dataset.contrasteHrl = resolveContrast(p) === 'high' ? 'alto' : 'estandar';
  raiz.dataset.enlacesHrl = p.underlineLinks ? 'si' : 'no';
  raiz.dataset.densidadHrl = p.density === 'compact' ? 'compacta' : 'normal';
  const deLaInstitucion = p.palette === INSTITUTIONAL;
  const paleta = PALETTES.find((o) => o.value === (deLaInstitucion ? institutional.base : p.palette));
  raiz.dataset.paletaHrl = paleta?.css ?? 'institucional';
  if (deLaInstitucion) raiz.dataset.institucionalHrl = 'si';
  else delete raiz.dataset.institucionalHrl;
  raiz.style.setProperty('--hrl-escala-texto', String(p.textScale));
  if (key) {
    try {
      localStorage.setItem(key, JSON.stringify(institutional ? { ...p, institutional: true } : p));
    } catch {
      // Si no se puede recordar, al menos se aplica en esta sesión.
    }
  }
  return p;
}

/* [prefs, cambiar(parcial), restablecer]. Con contraste «Como el sistema»,
   escucha el cambio del sistema operativo y lo aplica sin recargar. */
export function usePreferences(key, { institutional } = {}) {
  const hay = !!institutional;
  const base = institutional?.base;
  const [prefs, setPrefs] = useState(() => readPreferences(key, { institutional }));

  /* La marca puede llegar después (la trae una API): se vuelve a leer lo guardado,
     antes de aplicar nada con los valores de antes. */
  const [habia, setHabia] = useState(hay);
  if (habia !== hay) {
    setHabia(hay);
    setPrefs(readPreferences(key, { institutional }));
  }

  useEffect(() => {
    const opciones = { institutional: hay ? { base } : undefined };
    applyPreferences(prefs, key, opciones);
    if (prefs.contrast !== 'system' || !window.matchMedia) return undefined;
    const consulta = window.matchMedia(CONSULTA_CONTRASTE);
    const alCambiar = () => applyPreferences(prefs, undefined, opciones);
    consulta.addEventListener?.('change', alCambiar);
    return () => consulta.removeEventListener?.('change', alCambiar);
  }, [prefs, key, hay, base]);

  const cambiar = useCallback((parcial) => setPrefs((p) => validar({ ...p, ...parcial }, hay)), [hay]);
  const restablecer = useCallback(() => setPrefs({ ...preferenceDefaults(hay) }), [hay]);
  return [prefs, cambiar, restablecer];
}
