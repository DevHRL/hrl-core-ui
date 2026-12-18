/* Lo fuerte que es una contraseña nueva, mientras se escribe (2.5.0).

     <Input label="Contraseña nueva" kind="password" value={clave} onChange={…} id="clave" />
     <PasswordStrength value={clave} minLength={10} forbidden={[usuario]} />

   Cuatro tramos (Muy débil, Débil, Aceptable, Fuerte) y la lista de lo que
   falta, en palabras: el color de la barra nunca va solo. No decide si se
   puede guardar; eso lo dice quien la usa (y, al final, el servidor).

     minLength  el mínimo que exige el sistema (10 por omisión)
     forbidden  textos que no puede contener (el nombre de usuario)

   La cuenta es local y sencilla a propósito: largo, variedad de caracteres y
   que no contenga lo prohibido. Se anuncia con aria-live solo cuando cambia
   el tramo, no en cada letra. */
import { useMemo } from 'react';
import { Icon } from './icons.jsx';

const TRAMOS = [
  { nombre: 'Muy débil', tono: 'muy-debil' },
  { nombre: 'Débil', tono: 'debil' },
  { nombre: 'Aceptable', tono: 'aceptable' },
  { nombre: 'Fuerte', tono: 'fuerte' },
];

export function passwordStrength(valor = '', { minLength = 10, forbidden = [] } = {}) {
  const reglas = [
    { ok: valor.length >= minLength, texto: `Al menos ${minLength} caracteres` },
    { ok: /[a-záéíóúñ]/.test(valor) && /[A-ZÁÉÍÓÚÑ]/.test(valor), texto: 'Mayúsculas y minúsculas' },
    { ok: /\d/.test(valor), texto: 'Algún número' },
    { ok: /[^\p{L}\d]/u.test(valor), texto: 'Algún símbolo o espacio' },
  ];
  const prohibido = forbidden.filter(Boolean).find((f) => f.length >= 3 && valor.toLowerCase().includes(f.toLowerCase()));
  if (prohibido) reglas.push({ ok: false, texto: `Que no contenga «${prohibido}»` });
  let puntos = reglas.filter((r) => r.ok).length;
  if (valor.length >= minLength + 6) puntos += 1;
  if (!reglas[0].ok || prohibido) puntos = Math.min(puntos, 1);
  const tramo = valor ? Math.min(3, Math.max(0, puntos - 1)) : null;
  return { tramo, reglas };
}

export function PasswordStrength({ value = '', minLength = 10, forbidden = [], label = 'Fuerza de la contraseña' }) {
  const { tramo, reglas } = useMemo(() => passwordStrength(value, { minLength, forbidden }), [value, minLength, forbidden]);
  const t = tramo == null ? null : TRAMOS[tramo];

  return (
    <div className="hrl-fuerza">
      <div className="hrl-fuerza__barra" aria-hidden="true">
        {TRAMOS.map((x, i) => (
          <span key={x.nombre} className={`hrl-fuerza__tramo${t && i <= tramo ? ` hrl-fuerza__tramo--${t.tono}` : ''}`} />
        ))}
      </div>
      <p className="hrl-fuerza__nombre" aria-live="polite">
        {label}: <strong>{t ? t.nombre : 'sin escribir'}</strong>
      </p>
      <ul className="hrl-fuerza__reglas">
        {reglas.map((r) => (
          <li key={r.texto} className={r.ok ? 'hrl-fuerza__regla--ok' : undefined}>
            <Icon name={r.ok ? 'sh-ok' : 'sh-none'} size={14} />
            <span>
              {r.texto}
              <span className="hrl-oculto-visual">{r.ok ? ': cumplido' : ': falta'}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
