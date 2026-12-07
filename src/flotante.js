import { useEffect, useLayoutEffect, useState } from 'react';
import { anchoVisible } from './viewport.js';

/* Colocación de una lista anclada a un campo (Combobox, MultiCombobox,
   DateField). Es la regla de `DropdownMenu` (§ 3.1): debajo del campo si
   cabe, si no encima, y acotada a la ventana en los dos ejes. A diferencia del
   menú, la lista toma al menos el ancho del campo: se lee como su
   continuación.

   No es API pública. */

const MARGEN = 8;
const HUECO = 6;
const ALTO_MINIMO = 160;

export function useAnchoredPanel(abierto, refAncla, refPanel, { minWidth = 240 } = {}) {
  const [colocacion, setColocacion] = useState(null);

  useLayoutEffect(() => {
    if (!abierto) {
      setColocacion(null);
      return;
    }
    const ancla = refAncla.current?.getBoundingClientRect();
    const panel = refPanel.current;
    if (!ancla || !panel) return;

    const visibleAncho = anchoVisible();
    const visibleAlto = window.innerHeight;
    const ancho = Math.min(Math.max(ancla.width, minWidth), visibleAncho - MARGEN * 2);
    const alto = panel.scrollHeight;

    const abajo = visibleAlto - ancla.bottom - HUECO - MARGEN;
    const arriba = ancla.top - HUECO - MARGEN;
    const haciaAbajo = alto <= abajo || abajo >= arriba;
    const altoFinal = Math.min(alto, Math.max(haciaAbajo ? abajo : arriba, ALTO_MINIMO));

    setColocacion({
      /* Hacia arriba se ancla por abajo: al filtrar, la lista se acorta y
         sigue pegada al campo en vez de quedar flotando. */
      top: haciaAbajo ? ancla.bottom + HUECO : undefined,
      bottom: haciaAbajo ? undefined : visibleAlto - ancla.top + HUECO,
      left: Math.min(Math.max(ancla.left, MARGEN), Math.max(visibleAncho - ancho - MARGEN, MARGEN)),
      width: ancho,
      maxHeight: altoFinal,
      haciaAbajo,
    });
    // Se coloca al abrir; al filtrar solo cambia el alto, que ya se acomoda solo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto]);

  return colocacion;
}

/* Cierra la lista al pulsar fuera del campo y de la lista, y al desplazar la
   página (no al desplazar la propia lista). */
export function useCloseOutside(abierto, refs, cerrar) {
  useEffect(() => {
    if (!abierto) return undefined;
    const dentro = (nodo) => refs.some((r) => r.current?.contains(nodo));
    const alPulsar = (e) => {
      if (!dentro(e.target)) cerrar(false);
    };
    const alMover = (e) => {
      if (!dentro(e.target)) cerrar(false);
    };
    const alRedimensionar = () => cerrar(false);
    window.addEventListener('mousedown', alPulsar);
    window.addEventListener('scroll', alMover, true);
    window.addEventListener('resize', alRedimensionar);
    return () => {
      window.removeEventListener('mousedown', alPulsar);
      window.removeEventListener('scroll', alMover, true);
      window.removeEventListener('resize', alRedimensionar);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto, cerrar]);
}

/* Compara sin tildes ni mayúsculas: «Médico» se encuentra escribiendo
   «medico». */
export function normalizar(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}
