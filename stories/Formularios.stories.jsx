import { useEffect, useState } from 'react';
import { Combobox, DatePicker, FileDrop, Input, PasswordStrength } from '../src/index.js';

export default { title: 'Primitivos / Formularios nuevos' };

const SERVICIOS = [
  { value: 'ped', label: 'Pediatría', group: 'Piso 3', hint: '26 camas' },
  { value: 'mat', label: 'Maternidad', group: 'Piso 3', hint: '20 camas' },
  { value: 'utin', label: 'UTIN', group: 'Piso 3', hint: 'Cuidados intensivos neonatales' },
  { value: 'gin', label: 'Ginecología', group: 'Piso 4' },
  { value: 'cir', label: 'Cirugía', group: 'Piso 4' },
  { value: 'uci', label: 'UCI Cirugía', group: 'Piso 4' },
  { value: 'psi', label: 'Psiquiatría', group: 'Piso 1' },
  { value: 'inf', label: 'Infectología', group: 'Piso 1' },
  { value: 'onc', label: 'Oncología', group: 'Piso 1' },
];

/* En una ventana estrecha (o con el emulador de teléfono) el calendario y la
   lista se abren como hoja desde abajo. */
export const Fechas = () => {
  const [fecha, setFecha] = useState('2026-12-03');
  const [rango, setRango] = useState({ start: null, end: null });
  return (
    <div style={{ display: 'grid', gap: 16, maxWidth: 360 }}>
      <DatePicker label="Fecha de egreso" value={fecha} onChange={setFecha} today="2026-12-17" max="2026-12-17" hint="No puede ser posterior a hoy." />
      <DatePicker label="Periodo" mode="range" value={rango} onChange={setRango} today="2026-12-17" />
      <p>Elegido: {fecha ?? '—'} · {rango.start ?? '—'} a {rango.end ?? '—'}</p>
    </div>
  );
};

export const ListaConBuscador = () => {
  const [v, setV] = useState(null);
  return (
    <div style={{ maxWidth: 360 }}>
      <Combobox label="Servicio" options={SERVICIOS} value={v} onChange={setV} clearable searchPlaceholder="Buscar un servicio" />
    </div>
  );
};

/* El usuario «admin» está ocupado: se comprueba al dejar de escribir. */
export const ComprobandoYFuerza = () => {
  const [usuario, setUsuario] = useState('');
  const [estado, setEstado] = useState(null);
  const [clave, setClave] = useState('');
  useEffect(() => {
    if (!usuario) return setEstado(null);
    setEstado('comprobando');
    const t = setTimeout(() => setEstado(usuario === 'admin' ? 'ocupado' : 'libre'), 900);
    return () => clearTimeout(t);
  }, [usuario]);
  return (
    <div style={{ display: 'grid', gap: 16, maxWidth: 420 }}>
      <Input
        label="Usuario"
        value={usuario}
        onChange={(e) => setUsuario(e.target.value)}
        checking={estado === 'comprobando' && 'Comprobando si está libre…'}
        error={estado === 'ocupado' ? 'Ese usuario ya existe.' : undefined}
        success={estado === 'libre' ? 'Disponible.' : undefined}
      />
      <Input label="Contraseña nueva" kind="password" id="clave" value={clave} onChange={(e) => setClave(e.target.value)} autoComplete="new-password" />
      <PasswordStrength value={clave} minLength={10} forbidden={[usuario]} />
    </div>
  );
};

export const SubirArchivo = () => {
  const [archivos, setArchivos] = useState([]);
  const [leyendo, setLeyendo] = useState(false);
  return (
    <div style={{ maxWidth: 520 }}>
      <FileDrop
        label="Reporte del mes"
        accept=".xlsx"
        maxSize={10 * 1024 * 1024}
        hint="El Excel de la plantilla del mes."
        files={archivos}
        busy={leyendo}
        onFiles={(f) => {
          setLeyendo(true);
          setTimeout(() => {
            setArchivos(f);
            setLeyendo(false);
          }, 700);
        }}
        onRemove={(_, i) => setArchivos((a) => a.filter((__, j) => j !== i))}
      />
    </div>
  );
};
