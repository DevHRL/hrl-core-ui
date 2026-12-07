import { useState } from 'react';
import { FileInput } from '../src/index.js';

export default { title: 'Primitivos / FileInput' };

export const Foto = () => {
  const [archivo, setArchivo] = useState(null);
  return (
    <div style={{ maxWidth: 480 }}>
      <FileInput label="Foto del integrante" accept="image/*" maxSize={2_000_000} preview="image" value={archivo} onChange={setArchivo} hint="JPG o PNG, hasta 2 MB." />
    </div>
  );
};

export const Documento = () => {
  const [archivo, setArchivo] = useState(null);
  return (
    <div style={{ maxWidth: 480 }}>
      <FileInput label="Protocolo firmado" required accept=".pdf" maxSize={10_000_000} value={archivo} onChange={setArchivo} hint="PDF, hasta 10 MB." />
    </div>
  );
};
