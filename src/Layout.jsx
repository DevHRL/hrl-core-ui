import { useLayoutEffect, useRef } from 'react';
import { cx } from './variants.js';

/* Primitivas de maquetación. Existen para que una pantalla no tenga que escribir
   `style={{ display: 'flex', gap: '1rem' }}`: en la primera migración completa a
   un proyecto real quedaron 67 estilos en línea de este tipo, cada uno con su
   propia separación. Aquí la separación sale de la escala `--space-1…6`.

   Stack   una fila o una columna con separación fija entre sus hijos
     direction  column (por defecto) | row
     gap        1…6 (4, 8, 12, 16, 24, 32 px); por defecto 4
     align      start | center | end | stretch | baseline
     justify    start | center | end | between
     wrap       en fila, permite pasar a otra línea
     as         etiqueta que se dibuja (div por defecto)

   Grid    una rejilla que reparte el ancho sin escribir columnas
     min        ancho mínimo de cada celda en px: cuantas quepan (240 por
                defecto; con `columns`, 160)
     columns    columnas como máximo (2.5.1). Mientras cada una mida al menos
                `min`, son esas; si no caben, un número par se reparte a la
                mitad (4 → 2 → 1, como las cifras de un tablero en un celular)
                y uno impar pasa directo a una columna. Antes eran fijas: cuatro
                tarjetas en un celular medían 83 px y su texto se partía letra
                por letra.
     gap        1…6, por defecto 4

   Mosaic  las secciones de una página, acomodadas solas por su forma
     min        ancho mínimo de una columna en px (420 por defecto)
     gap        1…6, por defecto 4
     stacked    una sección debajo de otra, aunque quepan lado a lado (una
                pantalla que se lee de arriba abajo, como un paso a paso)
     Una tarjeta corta (Card sin contenido ancho) comparte fila con las tarjetas
     cortas que la rodean; una que trae algo ancho (tabla, calendario, pasos,
     tira de selección, otra rejilla) o `wide`, y todo lo que
     no es una tarjeta (un aviso, un párrafo, una fila de cifras), ocupan la fila
     entera. Si una fila de tarjetas cortas queda incompleta, las que quedan se
     estiran para llenarla: nunca queda un hueco al lado de una tarjeta. */

const ALINEACION = { start: 'flex-start', center: 'center', end: 'flex-end', stretch: 'stretch', baseline: 'baseline' };
const REPARTO = { start: 'flex-start', center: 'center', end: 'flex-end', between: 'space-between' };

export function Stack({
  direction = 'column',
  gap = 4,
  align,
  justify,
  wrap = false,
  as: Etiqueta = 'div',
  className,
  style,
  children,
  ...rest
}) {
  return (
    <Etiqueta
      className={cx('hrl-stack', direction === 'row' && 'hrl-stack--fila', wrap && 'hrl-stack--envuelta', className)}
      style={{
        '--hrl-gap': `var(--space-${gap})`,
        alignItems: ALINEACION[align],
        justifyContent: REPARTO[justify],
        ...style,
      }}
      {...rest}
    >
      {children}
    </Etiqueta>
  );
}

/* La pista de una rejilla con `columns`: el ancho de una columna según cuánto
   mide la rejilla, sin consulta de medios (sigue a su contenedor, no a la
   ventana). `(umbral - 100%) * 999` vale un número enorme por debajo del umbral
   y uno negativo por encima: dentro de clamp() funciona como un interruptor.
   Al ancho exacto de n columnas se le restan 0.5 px para que el redondeo no
   deje n - 1; el `1fr` de la pista devuelve ese medio píxel. */
function pistaConTope(n, min) {
  const g = 'var(--hrl-gap)';
  const ancho = (k) => `calc((100% - ${k - 1} * ${g}) / ${k} - 0.5px)`;
  const umbral = (k) => `calc((${k * min}px + ${k - 1} * ${g} - 100%) * 999)`;
  if (n <= 1) return '100%';
  if (n >= 4 && n % 2 === 0) {
    const mitad = n / 2;
    return `clamp(${ancho(n)}, max(min(${ancho(mitad)}, max(0px, ${umbral(n)})), ${umbral(mitad)}), 100%)`;
  }
  return `clamp(${ancho(n)}, ${umbral(n)}, 100%)`;
}

export function Grid({
  min,
  columns,
  gap = 4,
  as: Etiqueta = 'div',
  className,
  style,
  children,
  ...rest
}) {
  const columnas = columns
    ? `repeat(auto-fill, minmax(${pistaConTope(columns, min ?? 160)}, 1fr))`
    : `repeat(auto-fill, minmax(min(100%, ${min ?? 240}px), 1fr))`;
  return (
    <Etiqueta
      className={cx('hrl-grid', className)}
      style={{ '--hrl-gap': `var(--space-${gap})`, gridTemplateColumns: columnas, ...style }}
      {...rest}
    >
      {children}
    </Etiqueta>
  );
}

/* Lo que hace ancha a una tarjeta: contenido del kit que necesita la fila entera. */
/* Los gráficos de barras no cuentan: a media pantalla (más de 400 px) se leen
   bien, y dos gráficos lado a lado son justo lo que un tablero quiere. */
const ANCHO = '.hrl-table-wrap, .hrl-table, .hrl-cal, .hrl-pasos, .hrl-trayecto, .hrl-tira, .hrl-grid, .hrl-mosaico';

const esCorta = (el) => el.classList.contains('hrl-section') && !el.classList.contains('hrl-section--ancha') && !el.querySelector(ANCHO);

/* Reparte las columnas: corridas de tarjetas cortas en filas de `columnas`; la
   última fila de cada corrida, si queda incompleta, se reparte el ancho. Se
   escribe como variable CSS (--hrl-mosaico-span), no como estilo de React: el
   contenido de los hijos lo controla la aplicación. */
function acomodar(contenedor) {
  const columnas = getComputedStyle(contenedor).gridTemplateColumns.split(' ').filter(Boolean).length || 1;
  const hijos = [...contenedor.children];
  let corrida = [];
  const cerrar = () => {
    const resto = corrida.length % columnas;
    corrida.forEach((el, i) => {
      const enUltimaFila = resto && i >= corrida.length - resto;
      if (columnas === 1 || corrida.length === 1) el.style.removeProperty('--hrl-mosaico-span');
      else if (!enUltimaFila) el.style.setProperty('--hrl-mosaico-span', '1');
      else {
        const k = i - (corrida.length - resto);
        const base = Math.floor(columnas / resto);
        el.style.setProperty('--hrl-mosaico-span', String(k === resto - 1 ? columnas - base * (resto - 1) : base));
      }
      el.toggleAttribute('data-mosaico', columnas > 1 && corrida.length > 1);
    });
    corrida = [];
  };
  for (const el of hijos) {
    if (esCorta(el)) corrida.push(el);
    else {
      cerrar();
      el.style.removeProperty('--hrl-mosaico-span');
      el.removeAttribute('data-mosaico');
    }
  }
  cerrar();
}

export function Mosaic({ min = 420, gap = 4, stacked = false, as: Etiqueta = 'div', className, style, children, ...rest }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (stacked) {
      for (const hijo of el.children) {
        hijo.style.removeProperty('--hrl-mosaico-span');
        hijo.removeAttribute('data-mosaico');
      }
      return undefined;
    }
    let pendiente = 0;
    const programar = () => {
      cancelAnimationFrame(pendiente);
      pendiente = requestAnimationFrame(() => acomodar(el));
    };
    acomodar(el);
    const ro = new ResizeObserver(programar);
    ro.observe(el);
    /* El contenido cambia sin que cambie el mosaico: una tabla que llega, un
       paso que se abre. */
    const mo = new MutationObserver(programar);
    mo.observe(el, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(pendiente);
      ro.disconnect();
      mo.disconnect();
    };
  }, [stacked]);

  return (
    <Etiqueta
      ref={ref}
      className={cx('hrl-mosaico', stacked && 'hrl-mosaico--apilado', className)}
      style={{ '--hrl-gap': `var(--space-${gap})`, '--hrl-mosaico-min': `${min}px`, ...style }}
      {...rest}
    >
      {children}
    </Etiqueta>
  );
}

/* Rejilla de doce columnas (2.5.0), para lo que Grid y Mosaic no resuelven:
   un formulario con un campo ancho y dos angostos, una fila con una cifra
   grande y dos pequeñas. Cada Column dice cuántas de las doce ocupa.

     <Columns>
       <Column span={12} md={8}>…</Column>
       <Column span={12} md={4}>…</Column>
     </Columns>

     span   columnas en el ancho más estrecho (12 por omisión: una debajo de
            otra en el teléfono)
     md     desde 600 px de ancho del contenedor
     lg     desde 900 px

   Los cortes se miden contra el ancho de Columns, no de la ventana (container
   queries): dentro de una tarjeta angosta, las columnas se apilan aunque la
   pantalla sea grande. */
export function Columns({ gap = 4, as: Etiqueta = 'div', className, style, children, ...rest }) {
  return (
    <div className="hrl-columnas-marco">
      <Etiqueta className={cx('hrl-columnas', className)} style={{ '--hrl-gap': `var(--space-${gap})`, ...style }} {...rest}>
        {children}
      </Etiqueta>
    </div>
  );
}

export function Column({ span = 12, md, lg, as: Etiqueta = 'div', className, style, children, ...rest }) {
  const acotar = (n) => Math.min(12, Math.max(1, Math.round(n)));
  return (
    <Etiqueta
      className={cx('hrl-columna', className)}
      style={{
        '--hrl-span': acotar(span),
        '--hrl-span-md': acotar(md ?? span),
        '--hrl-span-lg': acotar(lg ?? md ?? span),
        ...style,
      }}
      {...rest}
    >
      {children}
    </Etiqueta>
  );
}
