import { useState } from 'react';
import { Input } from '../src/index.js';

export default { title: 'Primitivos / Input' };

export const Texto = () => {
  const [valor, setValor] = useState('');
  return <Input label="Campo" value={valor} onChange={(e) => setValor(e.target.value)} />;
};

export const Select = () => {
  const [valor, setValor] = useState('a');
  return (
    <Input
      label="Lista"
      kind="select"
      value={valor}
      onChange={(e) => setValor(e.target.value)}
      options={[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]}
    />
  );
};

export const Numero = () => <Input label="Monto" kind="number" disabled />;

export const ConAyudaYRequerido = () => (
  <Input label="Código" required info="Solo números, ocho dígitos" hint="Sin puntos ni guiones" />
);

export const ConError = () => (
  <Input label="Correo" value="no-es-un-correo" onChange={() => {}} error="El formato no es válido" />
);

export const Busqueda = () => <Input label="Buscar" labelHidden searchIcon placeholder="Buscar registro…" />;

/* 2.4.0: los cinco estados de un campo, uno al lado del otro. */
export const Estados = () => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
    <Input label="Normal" value="Texto" onChange={() => {}} />
    <Input label="Con error" value="abc" onChange={() => {}} error="Debe tener 10 caracteres" />
    <Input label="Correcto" value="hrl-2026" onChange={() => {}} success="Código disponible" />
    <Input label="Solo lectura" value="Registrado el 03/12/2026" readOnly />
    <Input label="Deshabilitado" value="No editable ahora" disabled />
  </div>
);
