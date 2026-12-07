import { useEffect, useState } from 'react';
import { ThemeState } from '@ladle/react';
import { applyTheme } from '../src/theme.js';
import { applyPreferences, readPreferences } from '../src/preferences.js';
import { IconSprite } from '../src/icons.jsx';
import '../tokens.css';
import './showroom.css';

/* El selector de tema de Ladle ya trae claro/oscuro/auto en su barra; solo
   falta traducirlo al atributo que tokens.css espera en <html>
   (data-tema-hrl), que es lo mismo que hace el interruptor real en
   cualquier app que consume el kit. */
function esOscuroDelSistema() {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

/* Densidad del catálogo: «Antes» es la cómoda (el aspecto de 2.0.0) y
   «Después» la compacta, la de siempre desde 2.1.0. Se guarda con la clave de preferencias del catálogo, la misma
   que usan las demos de AppShell, así que el perfil y el interruptor dicen lo
   mismo. Shift+D alterna. Con ?densidad=normal|compacta en la URL la historia
   queda fijada y el interruptor no aparece: así la comparación lado a lado
   monta las dos densidades en dos marcos. */
const CLAVE_PREFS = 'hrl_catalogo_prefs';
const DENSIDAD_FIJA = (() => {
  const v = new URLSearchParams(window.location.search).get('densidad');
  return v === 'compacta' ? 'compact' : v === 'normal' ? 'comfortable' : null;
})();

function InterruptorDensidad() {
  const [densidad, setDensidad] = useState(() => DENSIDAD_FIJA ?? readPreferences(CLAVE_PREFS).density);

  useEffect(() => {
    if (DENSIDAD_FIJA) {
      document.documentElement.dataset.densidadHrl = DENSIDAD_FIJA === 'compact' ? 'compacta' : 'normal';
      return;
    }
    applyPreferences({ ...readPreferences(CLAVE_PREFS), density: densidad }, CLAVE_PREFS);
  }, [densidad]);

  useEffect(() => {
    if (DENSIDAD_FIJA) return undefined;
    const alTeclear = (e) => {
      if (!e.shiftKey || e.key.toLowerCase() !== 'd' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      setDensidad((d) => (d === 'compact' ? 'comfortable' : 'compact'));
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, []);

  if (DENSIDAD_FIJA) return null;
  return (
    <div className="showroom-densidad" role="group" aria-label="Densidad del catálogo">
      <span className="showroom-densidad__rotulo">Densidad</span>
      {[
        ['comfortable', 'Antes', 'v2.0.0'],
        ['compact', 'Después', 'compacta'],
      ].map(([valor, nombre, nota]) => (
        <button
          key={valor}
          type="button"
          className="showroom-densidad__opcion"
          aria-pressed={densidad === valor}
          onClick={() => setDensidad(valor)}
        >
          {nombre} <span>· {nota}</span>
        </button>
      ))}
      <kbd className="showroom-densidad__atajo" title="Alterna con Shift+D">⇧D</kbd>
    </div>
  );
}

export const Provider = ({ globalState, storyMeta, children }) => {
  useEffect(() => {
    const quiereOscuro =
      globalState.theme === ThemeState.Dark ||
      (globalState.theme === ThemeState.Auto && esOscuroDelSistema());
    applyTheme(quiereOscuro ? 'oscuro' : 'claro');
  }, [globalState.theme]);

  useEffect(() => {
    document.title = 'Sistema de diseño HRL';
  }, []);

  /* Toda la base del kit —tipografía, box-sizing, tamaños, sombras, colores
     de texto— cuelga de `.hrl-nuevo`, el contenedor que dibuja AppShell. Una
     historia suelta no lo tiene y se vería con la tipografía del navegador y
     sin superficies; por eso cada historia se monta dentro de uno, como en
     una aplicación real. Las que ya traen su propio shell piden pantalla
     completa con `meta: { fullscreen: true }`. */
  const pantallaCompleta = storyMeta?.fullscreen === true;

  return (
    <>
      {/* La mayoría de los iconos son <use href="#nombre">: sin el sprite
         montado en algún punto del árbol, se ven en blanco. */}
      <IconSprite />
      <InterruptorDensidad />
      <div className={pantallaCompleta ? 'hrl-nuevo' : 'hrl-nuevo showroom'}>{children}</div>
    </>
  );
};
