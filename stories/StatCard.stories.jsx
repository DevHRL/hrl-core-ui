import { Grid, StatCard } from '../src/index.js';

export default { title: 'Primitivos / StatCard' };

export const Severidades = () => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
    <StatCard label="En rango" value="82%" severity="normal" info="Qué mide este indicador" />
    <StatCard label="Por revisar" value="12%" severity="suspect" info="Qué mide este indicador" />
    <StatCard label="Fuera de rango" value="6%" severity="abnormal" info="Qué mide este indicador" />
    <StatCard label="Neutral" value="10" severity="neutral" info="Qué mide este indicador" />
    <StatCard label="Sin dato" value="—" severity="nodata" info="Denominador cero: no se muestra 0%" />
  </div>
);

const MESES = ['Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep'];
const serie = (valores) => ({ label: 'Últimos seis meses', points: valores.map((value, i) => ({ label: MESES[i], value })) });

/* Cuatro por fila, como el Inicio de un área: en compacta la cifra y sus barras
   van debajo de la etiqueta; en una tarjeta ancha, a su derecha (2.1.1). */
export const ConTendencia = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12, maxWidth: 1180 }}>
      <StatCard label="Exámenes realizados" value="2,513 exámenes" info="Qué mide" note="-17.6 % frente a agosto" trend={serie([2810, 2790, 2805, 2702, 3050, 2513])} />
      <StatCard label="Pacientes" value="2,190 pacientes" info="Qué mide" note="-17.4 % frente a agosto" trend={serie([2400, 2380, 2390, 2350, 2650, 2190])} />
      <StatCard label="Monto recaudado" value="S/ 5,607.00" info="Qué mide" note="-22.4 % frente a agosto" trend={serie([7100, 6200, 6150, 6000, 7230, 5607])} />
      <StatCard label="Lecturas e informes" value="358 informes" info="Qué mide" note="Junio sin reporte: hueco, no cero" trend={serie([370, 360, null, 352, 371, 358])} />
    </div>
    <div style={{ maxWidth: 640 }}>
      <StatCard label="Raciones del año" value="303,441" info="Qué mide" note="Comensales y pacientes, acumulado" trend={serie([39370, 43606, 44001, 45282, 44316, 43433])} />
    </div>
  </div>
);

export const ConBarraYClic = () => (
  <StatCard label="Cobertura" value="64%" percent={64} severity="normal" info="Qué mide" onClick={() => {}} />
);

/* La misma fila de cifras a tres anchos de contenedor, para ver que se reacomoda
   en vez de apretarse (2.1.6): cuatro columnas, dos (un celular) y una. Dentro de
   cada tarjeta, por debajo de 150 px la etiqueta va arriba y la cifra debajo. */
const CUATRO = [
  { label: 'Listas', value: '96', percent: 75, severity: 'normal', note: 'Admisión, cobertura y autorización' },
  { label: 'En trámite', value: '14', percent: 11, severity: 'neutral', note: 'Se resuelven sin intervención' },
  { label: 'Por revisar', value: '7', percent: 5, severity: 'suspect', note: 'La próxima vence a las 8:45' },
  { label: 'En riesgo', value: '11', percent: 9, severity: 'abnormal', note: '4 cobertura · 4 admisión · 3 autorización' },
];

export const EnContenedoresAngostos = () => (
  <div style={{ display: 'grid', gap: 24 }}>
    {[960, 380, 280].map((ancho) => (
      <div key={ancho} style={{ width: ancho, maxWidth: '100%' }}>
        <p style={{ margin: '0 0 8px', fontSize: 'var(--text-sm)', color: 'var(--muted-foreground)' }}>{ancho} px</p>
        <Grid columns={4}>
          {CUATRO.map((c) => (
            <StatCard key={c.label} {...c} />
          ))}
        </Grid>
      </div>
    ))}
  </div>
);
