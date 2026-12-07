import { useState } from 'react';
import { cx } from './variants.js';

/* Una persona del equipo, para la página pública (módulo landing, 2.2.0):
   foto, nombre, cargo y una línea sobre lo que hace. Si no hay foto, o no
   carga, quedan sus iniciales sobre el verde agua, como en Avatar.

     name, role    nombre y cargo
     photo         URL de la foto (se recorta en 4:5, centrada arriba)
     description   una o dos líneas
     meta          nodo al pie (correo, anexo, horario)
     headingLevel  el nivel del nombre (3 por defecto, bajo el h2 de la sección) */
export function initialsOf(nombre = '') {
  const partes = nombre.replace(/^(dr|dra|lic|mg|ing)\.?\s+/i, '').trim().split(/\s+/).filter(Boolean);
  return ((partes[0]?.[0] ?? '') + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase();
}

export function PersonCard({ name, role, photo, description, meta, headingLevel = 3, className }) {
  const [sinFoto, setSinFoto] = useState(!photo);
  const Titulo = `h${Math.min(Math.max(headingLevel, 2), 6)}`;
  return (
    <article className={cx('hrl-persona', className)}>
      <div className="hrl-persona__foto">
        {sinFoto ? (
          <span className="hrl-persona__iniciales" aria-hidden="true">{initialsOf(name)}</span>
        ) : (
          <img src={photo} alt="" loading="lazy" decoding="async" onError={() => setSinFoto(true)} />
        )}
      </div>
      <div className="hrl-persona__texto">
        <Titulo className="hrl-persona__nombre">{name}</Titulo>
        {role && <p className="hrl-persona__cargo">{role}</p>}
        {description && <p className="hrl-persona__descripcion">{description}</p>}
        {meta && <div className="hrl-persona__meta">{meta}</div>}
      </div>
    </article>
  );
}
