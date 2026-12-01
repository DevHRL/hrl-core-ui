import { Alert, Button } from '../src/index.js';

export default { title: 'Primitivos / Alert' };

export const Tonos = () => (
  <div style={{ display: 'grid', gap: 12 }}>
    <Alert tone="info" title="Información">Un dato que conviene saber.</Alert>
    <Alert tone="success" title="Listo">La operación se completó.</Alert>
    <Alert tone="warning" title="Atención">Hay campos sin completar.</Alert>
    <Alert tone="error" title="Error">No se pudo guardar el registro.</Alert>
  </div>
);

/* En una tarjeta de un tercio de fila: la acción baja y el texto conserva su ancho. */
export const ConAccionAngosta = () => (
  <div style={{ display: 'grid', gridTemplateColumns: '333px 1fr', gap: 12, alignItems: 'start' }}>
    <Alert tone="warning" title="Se requieren datos de Epidemiología" action={<Button size="sm">Registrar datos</Button>}>
      Por mes y por tipo de infección: casos nuevos y su denominador. La tasa del año anterior y el valor referencial de la categoría.
    </Alert>
    <Alert tone="warning" title="Se requieren datos de Farmacia" action={<Button size="sm">Registrar datos</Button>}>
      Del Informe de Consumo Integrado de cada mes: total de ítems de medicamentos esenciales.
    </Alert>
  </div>
);

export const ConAccion = () => (
  <Alert tone="warning" title="Meta no definida" action={<Button size="sm" tone="ghost">Configurar</Button>}>
    Esta métrica no tiene una meta registrada.
  </Alert>
);
