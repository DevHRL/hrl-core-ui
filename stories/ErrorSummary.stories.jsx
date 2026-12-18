import { useState } from 'react';
import { Button, ErrorSummary, Input, focusFirstInvalid } from '../src/index.js';

export default { title: 'Primitivos / ErrorSummary' };

/* Envía el formulario vacío: el resumen recibe el foco, dice cuántos campos
   revisar y cada línea lleva a su campo. */
export const Formulario = () => {
  const [datos, setDatos] = useState({ actual: '', nueva: '', repetir: '' });
  /* Cuántas veces se intentó enviar: desde el primero, los errores se
     recalculan al escribir y el resumen se achica sin quitar el foco. */
  const [intentos, setIntentos] = useState(0);
  const cambiar = (k) => (e) => setDatos((d) => ({ ...d, [k]: e.target.value }));
  const errores = [];
  if (intentos) {
    if (!datos.actual) errores.push({ id: 'clave-actual', message: 'Escribe la contraseña actual para confirmar que eres tú.' });
    if (datos.nueva.length < 10) errores.push({ id: 'clave-nueva', message: 'La contraseña nueva debe tener al menos 10 caracteres.' });
    if (!datos.repetir || datos.repetir !== datos.nueva) errores.push({ id: 'clave-repetir', message: 'La repetición no coincide con la contraseña nueva.' });
  }
  const errorDe = (id) => errores.find((e) => e.id === id)?.message;

  const enviar = (e) => {
    e.preventDefault();
    setIntentos((n) => n + 1);
  };

  return (
    <form onSubmit={enviar} style={{ display: 'grid', gap: 16, maxWidth: 420 }} noValidate>
      <ErrorSummary errors={errores} focusKey={intentos} />
      <Input id="clave-actual" label="Contraseña actual" kind="password" value={datos.actual} onChange={cambiar('actual')} error={errorDe('clave-actual')} />
      <Input id="clave-nueva" label="Contraseña nueva" kind="password" value={datos.nueva} onChange={cambiar('nueva')} error={errorDe('clave-nueva')} />
      <Input
        id="clave-repetir"
        label="Repetir contraseña"
        kind="password"
        value={datos.repetir}
        onChange={cambiar('repetir')}
        error={errorDe('clave-repetir')}
        success={!errorDe('clave-repetir') && datos.repetir && datos.repetir === datos.nueva ? 'Las contraseñas coinciden' : undefined}
      />
      <div>
        <Button type="submit">Cambiar contraseña</Button>
      </div>
    </form>
  );
};

/* Formulario corto: sin resumen, el foco va directo al primer campo inválido. */
export const SinResumen = () => {
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState();
  return (
    <form
      id="corto"
      style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const falta = codigo ? undefined : 'Escribe el código';
        setError(falta);
        if (falta) requestAnimationFrame(() => focusFirstInvalid(document.getElementById('corto')));
      }}
    >
      <Input label="Código" value={codigo} onChange={(e) => setCodigo(e.target.value)} error={error} />
      <Button type="submit">Buscar</Button>
    </form>
  );
};
