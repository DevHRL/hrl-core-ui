import { useEffect, useId, useRef } from 'react';
import { Icon } from './icons.jsx';

/* El resumen de errores de un formulario (2.4.0). Al enviarlo con campos mal
   llenados, cada campo ya dice lo suyo (`error` de Input), pero en un
   formulario largo el primero puede estar fuera de la vista y quien usa un
   lector de pantalla no se entera de cuántos son. El resumen va arriba del
   formulario, recibe el foco al aparecer y enumera los errores; cada uno lleva
   al campo que lo tiene.

     errors     [{ id, label?, message }]: `id` es el del control (la prop `id`
                de Input), `label` el nombre del campo y `message` qué falta
     title      encabezado; por omisión dice cuántos campos revisar
     focusKey   cambia en cada intento de envío (un contador): el resumen
                vuelve a tomar el foco aunque ya estuviera a la vista
     autoFocus  recibe el foco al aparecer y con cada `focusKey` nuevo (true
                por omisión). En false se anuncia como alerta sin mover el foco

   Mientras la persona corrige, la lista puede achicarse sola (quien lo usa
   recalcula los errores al escribir): eso no mueve el foco, o cada letra la
   sacaría del campo que está corrigiendo.

   Sin errores no pinta nada: quien lo usa no necesita un condicional.

   Los errores son botones y no enlaces `#id`: un enlace cambiaría el hash, que
   en las aplicaciones del hospital es la ruta de la pantalla. */
export function ErrorSummary({ errors = [], title, autoFocus = true, focusKey }) {
  const caja = useRef(null);
  const idTitulo = useId();
  const hay = errors.length > 0;

  /* Al aparecer (de ninguno a alguno) y en cada intento nuevo. */
  useEffect(() => {
    if (autoFocus && hay) caja.current?.focus();
  }, [autoFocus, hay, focusKey]);

  if (!errors.length) return null;

  const encabezado =
    title ?? (errors.length === 1 ? 'Revisa este campo antes de continuar' : `Revisa estos ${errors.length} campos antes de continuar`);

  return (
    <div
      ref={caja}
      className="hrl-error hrl-alerta hrl-resumen-errores"
      tabIndex={-1}
      role={autoFocus ? 'group' : 'alert'}
      aria-labelledby={idTitulo}
    >
      <Icon name="sh-close" size={18} />
      <div className="hrl-alerta__cuerpo">
        <strong id={idTitulo} className="hrl-resumen-errores__titulo">
          {encabezado}
        </strong>
        <ul className="hrl-resumen-errores__lista">
          {errors.map((e) => (
            <li key={e.id}>
              <button type="button" className="hrl-resumen-errores__enlace" onClick={() => focusField(e.id)}>
                {e.label ? `${e.label}: ${e.message}` : e.message}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* Lleva el foco a un campo por su id y lo deja a la vista, centrado: arriba
   del todo quedaría tapado por la barra fija del AppShell. Devuelve el campo,
   o null si no existe. */
export function focusField(id) {
  const campo = typeof document === 'undefined' ? null : document.getElementById(id);
  if (!campo) return null;
  campo.scrollIntoView?.({ block: 'center' });
  campo.focus({ preventScroll: true });
  return campo;
}

/* Enfoca el primer campo inválido (`aria-invalid="true"`) dentro de `raiz`
   (el documento si no se pasa). Para el formulario corto que no necesita
   resumen: al enviar con errores, el foco va directo al primero. */
export function focusFirstInvalid(raiz) {
  const ambito = raiz ?? (typeof document === 'undefined' ? null : document);
  const campo = ambito?.querySelector('[aria-invalid="true"]');
  if (!campo) return null;
  campo.scrollIntoView?.({ block: 'center' });
  campo.focus({ preventScroll: true });
  return campo;
}
