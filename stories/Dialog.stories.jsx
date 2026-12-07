import { useState } from 'react';
import { Dialog, Button, Input } from '../src/index.js';

export default { title: 'Capas flotantes / Dialog' };

/* Se monta con createPortal en document.body: solo se ve correctamente
   sirviendo la historia en el navegador (`ladle serve`), no en una captura
   estática del árbol de React. */
export const Basico = () => {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <Button onClick={() => setAbierto(true)}>Abrir diálogo</Button>
      {abierto && (
        <Dialog title="Confirmar acción" subtitle="Esta operación no se puede deshacer" onClose={() => setAbierto(false)}>
          Contenido del diálogo.
        </Dialog>
      )}
    </>
  );
};

export const Destructivo = () => {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <Button tone="danger" onClick={() => setAbierto(true)}>Eliminar registro</Button>
      {abierto && (
        <Dialog
          title="Eliminar registro"
          subtitle="Se perderá el historial asociado. Esta acción no se puede deshacer."
          onClose={() => setAbierto(false)}
          footer={
            <>
              <Button tone="ghost" onClick={() => setAbierto(false)}>Cancelar</Button>
              <Button tone="danger" onClick={() => setAbierto(false)}>Eliminar</Button>
            </>
          }
        >
          ¿Confirmas que quieres eliminar este registro?
        </Dialog>
      )}
    </>
  );
};

/* Una confirmación abierta desde un formulario (2.2.0): el foco entra al
   campo, Tab da la vuelta dentro del diálogo de arriba y el primer Esc cierra
   solo la confirmación. Al cerrarla, el foco vuelve a «Descartar». */
export const Anidados = () => {
  const [abierto, setAbierto] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [nombre, setNombre] = useState('');
  return (
    <>
      <Button onClick={() => setAbierto(true)}>Editar protocolo</Button>
      {abierto && (
        <Dialog
          title="Editar protocolo"
          subtitle="Los cambios se guardan al pulsar Guardar"
          maxWidth={560}
          onClose={() => setAbierto(false)}
          footer={
            <>
              <Button tone="ghost" onClick={() => setConfirmar(true)}>Descartar</Button>
              <Button onClick={() => setAbierto(false)}>Guardar</Button>
            </>
          }
        >
          <Input label="Título del protocolo" value={nombre} onChange={(e) => setNombre(e.target.value)} />
          {confirmar && (
            <Dialog
              title="¿Descartar los cambios?"
              subtitle="Lo escrito en este formulario se perderá."
              maxWidth={440}
              onClose={() => setConfirmar(false)}
              footer={
                <>
                  <Button tone="ghost" onClick={() => setConfirmar(false)}>Seguir editando</Button>
                  <Button
                    tone="danger"
                    onClick={() => {
                      setConfirmar(false);
                      setAbierto(false);
                    }}
                  >
                    Descartar
                  </Button>
                </>
              }
            >
              El formulario se cerrará sin guardar.
            </Dialog>
          )}
        </Dialog>
      )}
    </>
  );
};
