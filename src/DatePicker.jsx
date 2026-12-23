import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Icon } from './icons.jsx';
import { Capa, useEsTelefono } from './Capa.jsx';

/* Selector de fecha o de rango de fechas, con atajos (2.5.0).

     <DatePicker label="Fecha de egreso" value="2026-12-03" onChange={setFecha} />
     <DatePicker label="Periodo" mode="range" value={{ start, end }} onChange={setRango} />

   Las fechas viajan como texto ISO ('2026-12-03'), lo mismo que un <input
   type="date">: sin zonas horarias que corran un día.

     mode      single (por omisión) | range
     presets   atajos [{ label, value }]: `value` es la fecha o el rango, o una
               función que lo devuelve. Por omisión, los de cada modo («Hoy»,
               «Últimos 7 días», «Mes anterior»…); `false` los quita
     min, max  límites ISO: lo de fuera no se puede elegir
     today     el «hoy» de los atajos (ISO). Por omisión, el del navegador;
               una aplicación con reloj propio (simulado) pasa el suyo
     maxDays   en un rango, cuántos días puede abarcar como máximo (contando
               los dos extremos): los atajos que se pasan no salen y, elegido el
               primer día, los que quedan fuera se bloquean
     months    1 (por omisión) | 2 meses a la vista. En el teléfono, siempre 1
     customRange  en un rango, añade el atajo «Personalizado» y el calendario
               solo sale al elegirlo (o si el valor no es ningún atajo)
     error, hint, required, id, disabled, labelHidden   como en Input

   El calendario se recorre con el teclado: flechas (día y semana), Re Pág y Av
   Pág (mes), Inicio y Fin (semana), Intro para elegir. En un rango, el primer
   día elegido es el inicio y el segundo el fin (si es anterior, se invierten).
   En el teléfono se abre como una hoja desde abajo, con los atajos en fila. */

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const SEMANA = [['Lu', 'Lunes'], ['Ma', 'Martes'], ['Mi', 'Miércoles'], ['Ju', 'Jueves'], ['Vi', 'Viernes'], ['Sá', 'Sábado'], ['Do', 'Domingo']];

const aIso = (d) => d.toISOString().slice(0, 10);
const deIso = (s) => (s ? new Date(`${s}T00:00:00Z`) : null);
const sumarDias = (iso, n) => {
  const d = deIso(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return aIso(d);
};
const sumarMeses = (iso, n) => {
  const d = deIso(iso);
  const dia = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  const fin = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(dia, fin));
  return aIso(d);
};
const inicioDeMes = (iso) => `${iso.slice(0, 7)}-01`;
const finDeMes = (iso) => aIso(new Date(Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)), 0)));
const hoyLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export const formatearFecha = (iso) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : '');
const nombreLargo = (iso) => {
  const d = deIso(iso);
  return `${SEMANA[(d.getUTCDay() + 6) % 7][1]} ${d.getUTCDate()} de ${MESES[d.getUTCMonth()].toLowerCase()} de ${d.getUTCFullYear()}`;
};

/* Los atajos de siempre. Se calculan con el «hoy» que corresponda. */
export function datePresets(mode, hoy) {
  if (mode === 'range') {
    const mesAnterior = sumarMeses(inicioDeMes(hoy), -1);
    return [
      { label: 'Hoy', value: { start: hoy, end: hoy } },
      { label: 'Últimos 7 días', value: { start: sumarDias(hoy, -6), end: hoy } },
      { label: 'Últimos 30 días', value: { start: sumarDias(hoy, -29), end: hoy } },
      { label: 'Este mes', value: { start: inicioDeMes(hoy), end: hoy } },
      { label: 'Mes anterior', value: { start: mesAnterior, end: finDeMes(mesAnterior) } },
      { label: 'Este año', value: { start: `${hoy.slice(0, 4)}-01-01`, end: hoy } },
    ];
  }
  return [
    { label: 'Hoy', value: hoy },
    { label: 'Ayer', value: sumarDias(hoy, -1) },
    { label: 'Hace una semana', value: sumarDias(hoy, -7) },
  ];
}

function Mes({ visible, onVisible, foco, onFoco, elegir, valor, provisional, encima, onEncima, mode, min, max, hoy, autoFocus, vistos, conAnterior = true, conSiguiente = true }) {
  const anio = Number(visible.slice(0, 4));
  const mes = Number(visible.slice(5, 7));
  const total = new Date(Date.UTC(anio, mes, 0)).getUTCDate();
  const desfase = (new Date(Date.UTC(anio, mes - 1, 1)).getUTCDay() + 6) % 7;
  const rejilla = useRef(null);

  useEffect(() => {
    if (autoFocus) rejilla.current?.querySelector(`[data-fecha="${foco}"]`)?.focus();
  }, [foco, autoFocus]);

  const fuera = (iso) => (min && iso < min) || (max && iso > max);
  const mover = (iso) => {
    if (fuera(iso)) return;
    onFoco(iso);
    if (!vistos.includes(iso.slice(0, 7))) onVisible(inicioDeMes(iso));
  };

  const tecla = (e, iso) => {
    const d = deIso(iso);
    const dia = (d.getUTCDay() + 6) % 7;
    const destinos = {
      ArrowLeft: () => sumarDias(iso, -1),
      ArrowRight: () => sumarDias(iso, 1),
      ArrowUp: () => sumarDias(iso, -7),
      ArrowDown: () => sumarDias(iso, 7),
      PageUp: () => sumarMeses(iso, -1),
      PageDown: () => sumarMeses(iso, 1),
      Home: () => sumarDias(iso, -dia),
      End: () => sumarDias(iso, 6 - dia),
    };
    if (destinos[e.key]) {
      e.preventDefault();
      mover(destinos[e.key]());
    }
  };

  /* El tramo que se pinta: el rango elegido o, mientras se elige el fin, del
     inicio al día bajo el puntero (o con el foco). */
  const inicio = mode === 'range' ? (provisional ?? valor?.start) : null;
  const fin = mode === 'range' ? (provisional ? (encima ?? foco) : valor?.end) : null;
  const [desde, hasta] = inicio && fin ? [inicio, fin].sort() : [inicio, inicio];

  /* Si el foco quedó en otro mes (se pasó de mes con las flechas de arriba), el
     primer día de este es el que se alcanza con Tab. */
  const focoEnMes = foco.slice(0, 7) === visible.slice(0, 7);
  const dias = Array.from({ length: total }, (_, i) => `${visible.slice(0, 7)}-${String(i + 1).padStart(2, '0')}`);

  return (
    <div className="hrl-fecha__mes">
      <div className="hrl-fecha__cabecera">
        {conAnterior ? (
          <button type="button" className="hrl-iconbtn" onClick={() => onVisible(sumarMeses(visible, -1))} aria-label="Mes anterior">
            <Icon name="sh-chevron" size={18} style={{ transform: 'rotate(180deg)' }} />
          </button>
        ) : <span className="hrl-fecha__hueco" aria-hidden="true" />}
        <strong aria-live="polite">{MESES[mes - 1]} {anio}</strong>
        {conSiguiente ? (
          <button type="button" className="hrl-iconbtn" onClick={() => onVisible(sumarMeses(visible, 1))} aria-label="Mes siguiente">
            <Icon name="sh-chevron" size={18} />
          </button>
        ) : <span className="hrl-fecha__hueco" aria-hidden="true" />}
      </div>
      <div className="hrl-fecha__rejilla" role="grid" aria-label={`${MESES[mes - 1]} ${anio}`} ref={rejilla} onMouseLeave={() => onEncima(null)}>
        <div role="row" className="hrl-fecha__fila">
          {SEMANA.map(([corto, largo]) => (
            <span key={corto} role="columnheader" className="hrl-fecha__dia-semana">
              <abbr title={largo}>{corto}</abbr>
            </span>
          ))}
        </div>
        {Array.from({ length: Math.ceil((desfase + total) / 7) }, (_, semana) => (
          <div role="row" className="hrl-fecha__fila" key={semana}>
            {Array.from({ length: 7 }, (_, c) => {
              const i = semana * 7 + c - desfase;
              if (i < 0 || i >= total) return <span key={c} role="gridcell" className="hrl-fecha__vacio" />;
              const iso = dias[i];
              const elegido = mode === 'range' ? iso === desde || iso === hasta : iso === valor;
              const enTramo = mode === 'range' && desde && hasta && iso > desde && iso < hasta;
              const deshabilitado = fuera(iso);
              return (
                <span key={iso} role="gridcell" aria-selected={elegido || enTramo || undefined}>
                  <button
                    type="button"
                    data-fecha={iso}
                    className={[
                      'hrl-fecha__dia',
                      elegido && 'hrl-fecha__dia--elegido',
                      enTramo && 'hrl-fecha__dia--tramo',
                      iso === hoy && 'hrl-fecha__dia--hoy',
                    ].filter(Boolean).join(' ')}
                    tabIndex={(focoEnMes ? iso === foco : i === 0) ? 0 : -1}
                    disabled={deshabilitado}
                    aria-label={`${nombreLargo(iso)}${iso === hoy ? ', hoy' : ''}`}
                    aria-current={iso === hoy ? 'date' : undefined}
                    onClick={() => elegir(iso)}
                    onKeyDown={(e) => tecla(e, iso)}
                    onFocus={() => onFoco(iso)}
                    onMouseEnter={() => onEncima(iso)}
                  >
                    {Number(iso.slice(8, 10))}
                  </button>
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export function DatePicker({
  label = 'Fecha',
  mode = 'single',
  value,
  onChange,
  presets,
  min,
  max,
  today,
  placeholder,
  required = false,
  error,
  hint,
  id,
  disabled = false,
  labelHidden = false,
  maxDays,
  months = 1,
  customRange = false,
}) {
  const hoy = today ?? hoyLocal();
  const base = useId();
  const idBoton = id ?? `${base}-boton`;
  const idError = error ? `${base}-error` : undefined;
  const idPista = hint ? `${base}-pista` : undefined;
  const boton = useRef(null);
  const telefono = useEsTelefono();
  const [abierto, setAbierto] = useState(false);
  const [provisional, setProvisional] = useState(null);
  const referencia = (mode === 'range' ? value?.start : value) ?? hoy;
  const [visible, setVisible] = useState(inicioDeMes(referencia));
  const [foco, setFoco] = useState(referencia);
  const [encima, setEncima] = useState(null);
  const [personalizado, setPersonalizado] = useState(false);
  const dos = months === 2 && !telefono;
  const limite = mode === 'range' ? maxDays : undefined;

  const atajos = useMemo(() => {
    if (presets === false) return [];
    return (presets ?? datePresets(mode, hoy))
      .map((p) => ({ ...p, value: typeof p.value === 'function' ? p.value(hoy) : p.value }))
      .filter((p) => !limite || p.value.end <= sumarDias(p.value.start, limite - 1));
  }, [presets, mode, hoy, limite]);

  /* Con el primer día ya elegido, el fin no puede alejarse más de `maxDays`. */
  const cotaMin = limite && provisional ? sumarDias(provisional, 1 - limite) : null;
  const cotaMax = limite && provisional ? sumarDias(provisional, limite - 1) : null;
  const minimo = cotaMin && (!min || cotaMin > min) ? cotaMin : min;
  const maximo = cotaMax && (!max || cotaMax < max) ? cotaMax : max;

  const abrir = () => {
    /* Con dos meses, `visible` es el de la izquierda: se abre con el del final
       del rango a la derecha, que es lo más reciente. */
    const ref = (mode === 'range' ? value?.start : value) ?? hoy;
    const ultimo = (mode === 'range' ? value?.end : null) ?? ref;
    setVisible(dos ? sumarMeses(inicioDeMes(ultimo), -1) : inicioDeMes(ref));
    setFoco(dos ? ultimo : ref);
    setProvisional(null);
    setEncima(null);
    setPersonalizado(Boolean(value?.start) && !atajoActivo);
    setAbierto(true);
  };
  const cerrar = () => {
    setAbierto(false);
    setProvisional(null);
    boton.current?.focus();
  };

  const elegir = (iso) => {
    if (mode !== 'range') {
      onChange?.(iso);
      cerrar();
      return;
    }
    if (!provisional) {
      setProvisional(iso);
      return;
    }
    const [start, end] = [provisional, iso].sort();
    onChange?.({ start, end });
    cerrar();
  };

  const texto = mode === 'range'
    ? value?.start ? `${formatearFecha(value.start)} – ${formatearFecha(value.end ?? value.start)}` : ''
    : formatearFecha(value);
  const vacio = placeholder ?? (mode === 'range' ? 'Elegir un rango' : 'Elegir una fecha');
  const atajoActivo = atajos.find((a) => (mode === 'range' ? a.value.start === value?.start && a.value.end === value?.end : a.value === value));

  const conAtajoPropio = customRange && mode === 'range' && atajos.length > 0;
  const conCalendario = !conAtajoPropio || personalizado;

  const vistos = dos ? [visible.slice(0, 7), sumarMeses(visible, 1).slice(0, 7)] : [visible.slice(0, 7)];
  const propsMes = {
    onVisible: setVisible, foco, onFoco: setFoco, elegir, valor: value, provisional,
    encima, onEncima: setEncima, mode, min: minimo, max: maximo, hoy, vistos,
  };

  return (
    <div className={['hrl-field', error && 'hrl-field--error', disabled && 'hrl-field--deshabilitado'].filter(Boolean).join(' ')}>
      <span id={`${base}-etiqueta`} className={labelHidden ? 'hrl-oculto-visual' : 'hrl-field__label'}>
        {label}
        {required && <span className="hrl-field__req">*</span>}
      </span>
      <button
        ref={boton}
        id={idBoton}
        type="button"
        className="hrl-field__wrap hrl-fecha__disparador"
        onClick={() => (abierto ? cerrar() : abrir())}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={abierto}
        aria-labelledby={`${base}-etiqueta ${idBoton}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={[idError, idPista].filter(Boolean).join(' ') || undefined}
      >
        <Icon name="sh-calendar" size={17} style={{ color: 'var(--subtle-foreground)', flex: '0 0 auto' }} />
        <span className={texto ? 'hrl-fecha__valor' : 'hrl-fecha__valor hrl-fecha__valor--vacio'}>
          {atajoActivo && mode === 'range' ? (customRange ? atajoActivo.label : `${atajoActivo.label} (${texto})`) : texto || vacio}
        </span>
      </button>
      {error && (
        <span className="hrl-field__error" id={idError}>
          <Icon name="sh-crit" size={15} />
          {error}
        </span>
      )}
      {hint && (
        <span className="hrl-field__hint" id={idPista}>
          {hint}
        </span>
      )}

      {abierto && (
        <Capa ancla={boton} onClose={cerrar} titulo={label} anchoMinimo={null} redibujo={conCalendario} className="hrl-fecha">
          {atajos.length > 0 && (
            <div className={telefono ? 'hrl-fecha__atajos hrl-fecha__atajos--fila' : 'hrl-fecha__atajos'} role="group" aria-label="Atajos">
              {atajos.map((a) => (
                <button
                  key={a.label}
                  type="button"
                  className={`hrl-chip${a === atajoActivo && !(conAtajoPropio && personalizado) ? ' hrl-chip--activo' : ''}`}
                  aria-pressed={a === atajoActivo && !(conAtajoPropio && personalizado)}
                  onClick={() => {
                    onChange?.(a.value);
                    cerrar();
                  }}
                >
                  {a.label}
                </button>
              ))}
              {conAtajoPropio && (
                <button
                  type="button"
                  className={`hrl-chip${personalizado ? ' hrl-chip--activo' : ''}`}
                  aria-pressed={personalizado}
                  onClick={() => setPersonalizado(true)}
                >
                  Personalizado
                </button>
              )}
            </div>
          )}
          {conCalendario && (
          <div className="hrl-fecha__panel">
            <div className={dos ? 'hrl-fecha__meses' : undefined}>
              <Mes {...propsMes} visible={visible} conSiguiente={!dos} autoFocus />
              {dos && (
                <Mes {...propsMes} visible={sumarMeses(visible, 1)} onVisible={(v) => setVisible(sumarMeses(v, -1))} conAnterior={false} autoFocus />
              )}
            </div>
            <p className="hrl-fecha__ayuda" aria-live="polite">
              {mode === 'range'
                ? provisional
                  ? `Desde el ${formatearFecha(provisional)}: elija el último día${limite ? ` (máximo ${limite} días)` : ''}.`
                  : 'Elija el primer día del rango.'
                : 'Flechas para moverse, Intro para elegir.'}
            </p>
            {!required && (value && (mode !== 'range' || value.start)) && (
              <button
                type="button"
                className="hrl-btn hrl-btn--enlace"
                onClick={() => {
                  onChange?.(mode === 'range' ? { start: null, end: null } : null);
                  cerrar();
                }}
              >
                Quitar la fecha
              </button>
            )}
          </div>
          )}
        </Capa>
      )}
    </div>
  );
}
