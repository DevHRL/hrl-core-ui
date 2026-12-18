/* La barra de lo elegido en una tabla (2.5.0): cuántas filas hay
   seleccionadas y qué se puede hacer con todas a la vez. Aparece solo con
   algo elegido, pegada al pie de la ventana para que no se pierda al bajar
   por la tabla; en el teléfono ocupa el ancho y deja libre el borde inferior
   del sistema (safe-area).

     <BulkBar count={elegidas.length} onClear={() => setElegidas([])}>
       <Button tone="ghost" onClick={exportar}>Exportar</Button>
       <Button tone="danger" holdToConfirm onClick={eliminar}>Eliminar</Button>
     </BulkBar>

   No sabe qué son las filas: el texto de la cuenta se puede cambiar con
   `label` (n => «3 reportes elegidos»). */
import { Icon } from './icons.jsx';

export function BulkBar({ count = 0, onClear, label = (n) => `${n} ${n === 1 ? 'fila elegida' : 'filas elegidas'}`, children }) {
  if (!count) return null;
  return (
    <div className="hrl-portal hrl-lote" role="region" aria-label="Acciones sobre lo elegido">
      <span className="hrl-lote__cuenta" aria-live="polite">
        {label(count)}
      </span>
      <div className="hrl-lote__acciones">{children}</div>
      {onClear && (
        <button type="button" className="hrl-iconbtn hrl-lote__quitar" onClick={onClear} aria-label="Quitar la selección">
          <Icon name="sh-close" size={18} />
        </button>
      )}
    </div>
  );
}
