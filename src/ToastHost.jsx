import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './icons.jsx';
import { EXIT_MS } from './useExitAnimation.js';

/* Cola de avisos: `toast.success('Guardado')` desde cualquier sitio —un
   manejador, una mutación— sin un estado por pantalla. `Toast` sigue igual
   para quien ya lo usa con su propio estado.

     <ToastHost />                     una vez, junto a <IconSprite />
     toast.success('Protocolo registrado', { description: 'Expediente 12/2026' });
     toast.error('No se pudo guardar', { id: 'guardar' });   // mismo id: lo reemplaza
     toast.dismiss('guardar');

   El tono va en el icono **y** en el color (nunca solo en el color). Se ven
   hasta tres a la vez; el más antiguo sale primero. Un error se queda 7 s (o
   hasta cerrarlo) y se anuncia con role="alert"; los demás, 3,6 s, con
   role="status". */

const TONOS = {
  success: { icono: 'sh-ok', rol: 'status', duracion: 3600 },
  info: { icono: 'sh-info', rol: 'status', duracion: 3600 },
  warning: { icono: 'sh-warn', rol: 'status', duracion: 5000 },
  error: { icono: 'sh-crit', rol: 'alert', duracion: 7000 },
};
const VISIBLES = 3;

let avisos = [];
let siguienteId = 1;
const oyentes = new Set();
const temporizadores = new Map();

function publicar(lista) {
  avisos = lista;
  oyentes.forEach((f) => f(avisos));
}

function quitar(id) {
  clearTimeout(temporizadores.get(id));
  temporizadores.delete(id);
  if (!avisos.some((a) => a.id === id && !a.saliendo)) return;
  /* Primero se marca para animar la salida; después se borra. */
  publicar(avisos.map((a) => (a.id === id ? { ...a, saliendo: true } : a)));
  setTimeout(() => publicar(avisos.filter((a) => a.id !== id)), EXIT_MS);
}

function mostrar(tone, title, { description, id, duration } = {}) {
  const clave = id ?? `aviso-${siguienteId++}`;
  const aviso = { id: clave, tone, title, description, saliendo: false };
  const existe = avisos.some((a) => a.id === clave);
  let lista = existe ? avisos.map((a) => (a.id === clave ? aviso : a)) : [...avisos, aviso];
  /* Más de tres: el más antiguo deja su sitio. */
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

export const toast = {
  success: (title, opciones) => mostrar('success', title, opciones),
  error: (title, opciones) => mostrar('error', title, opciones),
  info: (title, opciones) => mostrar('info', title, opciones),
  warning: (title, opciones) => mostrar('warning', title, opciones),
  /* Sin id, cierra todos. */
  dismiss: (id) => (id == null ? avisos.forEach((a) => quitar(a.id)) : quitar(id)),
};

export function ToastHost() {
  const [lista, setLista] = useState(avisos);

  useEffect(() => {
    oyentes.add(setLista);
    setLista(avisos);
    return () => oyentes.delete(setLista);
  }, []);

  if (typeof document === 'undefined') return null;

  /* El contenedor existe siempre, vacío o no: una región viva que aparece con
     su contenido ya dentro no siempre se anuncia. */
  return createPortal(
    <div className="hrl-portal hrl-avisos" aria-live="polite">
      {lista.map((a) => {
        const tono = TONOS[a.tone] ?? TONOS.info;
        return (
          <div
            key={a.id}
            role={tono.rol}
            className={`hrl-avisos__item hrl-avisos__item--${a.tone}${a.saliendo ? ' hrl-avisos__item--saliendo' : ''}`}
          >
            <Icon name={tono.icono} size={18} className="hrl-avisos__icono" />
            <div className="hrl-avisos__texto">
              <span className="hrl-avisos__titulo">{a.title}</span>
              {a.description && <span className="hrl-avisos__desc">{a.description}</span>}
            </div>
            <button type="button" className="hrl-avisos__cerrar" aria-label="Cerrar aviso" onClick={() => quitar(a.id)}>
              <Icon name="sh-close" size={14} />
            </button>
          </div>
        );
      })}
    </div>,
    document.body,
  );
}
