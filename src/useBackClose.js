import { useEffect, useRef } from 'react';

/* «Atrás» cierra lo que está abierto (2.6.0), en pantallas táctiles o estrechas.

   En un teléfono, el gesto de volver es la forma habitual de quitar de encima
   un cajón, una hoja o un diálogo. Sin esto, cambiaba la pantalla de detrás y
   la capa seguía puesta (o se salía del sistema).

     useBackClose(open, close)

   Cómo funciona: al abrir se añade al historial una entrada con la MISMA
   dirección. «Atrás» la consume, y aquí se cierra la capa de arriba.

   Al cerrar de otra forma (la X, Esc, elegir una pantalla) la entrada NO se
   quita: `history.back()` es asíncrono y, si a la vez se navega, deshace esa
   navegación. Se queda, la aprovecha la próxima capa y, si nadie la usa,
   «Atrás» la salta sola: nunca cuesta un toque de más.

   La marca va en `history.state` junto a lo que ya hubiera. Una entrada de
   otra parte (la aplicación navega, o escribe la suya) no la lleva y se ignora. */
const CLAVE = 'hrlCapa';
const CONSULTA = '(pointer: coarse), (max-width: 899px)';
const capas = []; // abiertas, la última encima
let actual = null; // marca de la entrada en la que se está
let escuchando = false;

const leer = () => window.history.state?.[CLAVE] ?? null;
const escribir = (metodo, marca) => {
  window.history[metodo]({ ...window.history.state, [CLAVE]: marca }, '');
  actual = marca;
};

function reservar() {
  if ((actual?.nivel ?? 0) >= capas.length) return; // hay una entrada libre de antes
  if (!actual) escribir('replaceState', { serie: `${Date.now()}-${Math.random()}`, nivel: 0 });
  while (actual.nivel < capas.length) escribir('pushState', { serie: actual.serie, nivel: actual.nivel + 1 });
}

function alVolver() {
  const antes = actual;
  actual = leer();
  const retrocede = antes && actual && antes.serie === actual.serie && actual.nivel < antes.nivel;
  if (!retrocede) return;
  if (capas.length > actual.nivel) {
    while (capas.length > actual.nivel) capas.pop().cerrar();
  } else {
    window.history.back(); // entrada que quedó de una capa ya cerrada
  }
}

function escuchar() {
  if (escuchando) return;
  escuchando = true;
  actual = leer();
  window.addEventListener('popstate', alVolver);
  /* La aplicación navega escribiendo el hash: la entrada nueva no lleva marca. */
  window.addEventListener('hashchange', () => { actual = leer(); });
}

export function useBackClose(open, close) {
  const cerrar = useRef(close);
  cerrar.current = close;

  useEffect(() => {
    if (!open || !window.matchMedia?.(CONSULTA).matches) return undefined;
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

/* También al cargar: tras recargar con una entrada pendiente, «Atrás» la salta. */
if (typeof window !== 'undefined' && window.history?.state?.[CLAVE]) escuchar();
