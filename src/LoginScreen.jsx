import { useState } from 'react';
import { Alert } from './Alert.jsx';
import { Button } from './Button.jsx';
import { Checkbox } from './Checkbox.jsx';
import { HrlLogo } from './HrlLogo.jsx';
import { Icon, Sprite } from './icons.jsx';
import { Input } from './Input.jsx';
import { cx } from './variants.js';

/* Pantallas de acceso: ingreso y cambio obligatorio de contraseña.

   Ninguna consulta nada: reciben `onSubmit` y lo esperan. Si `onSubmit` lanza,
   se muestra el mensaje del error; si termina, la aplicación decide qué sigue.
   Así el kit no conoce ningún endpoint (design.md § 1) y cada sistema conserva
   su propio mecanismo de sesión.

   Fondo. Como en el sistema anterior, la pantalla muestra la fachada del
   hospital según la hora del día. `backdrop` elige:
     'auto'    (por defecto) la que corresponde a la hora
     'none'    sin imagen, solo el color de superficie
     'dawn' | 'morning' | 'afternoon' | 'dusk' | 'lit-night' | 'night'
   Mientras la imagen baja (pesa cientos de kB) se ve el color de fondo, no un
   hueco en blanco. */

/* Tramos de hora [desde, hasta) de cada fachada. Fuera de ellos, es de noche. */
const TRAMOS = [
  { desde: 5, hasta: 7, fondo: 'dawn' },
  { desde: 7, hasta: 12, fondo: 'morning' },
  { desde: 12, hasta: 17, fondo: 'afternoon' },
  { desde: 17, hasta: 19, fondo: 'dusk' },
  { desde: 19, hasta: 22, fondo: 'lit-night' },
];
export const LOGIN_BACKDROPS = ['dawn', 'morning', 'afternoon', 'dusk', 'lit-night', 'night'];

/* La fachada que corresponde a una hora (0-23). */
export function backdropForHour(hora) {
  return TRAMOS.find((t) => hora >= t.desde && hora < t.hasta)?.fondo ?? 'night';
}

const TEXTOS = {
  username: 'Usuario',
  password: 'Contraseña',
  submit: 'Ingresar',
  submitting: 'Ingresando…',
  errorTitle: 'No se pudo ingresar',
  changeTitle: 'Cambie su contraseña',
  changeIntro: 'Por seguridad debe reemplazar la contraseña inicial antes de usar el sistema.',
  current: 'Contraseña actual',
  next: 'Contraseña nueva',
  repeat: 'Repita la contraseña nueva',
  save: 'Guardar y continuar',
  saving: 'Guardando…',
  changeErrorTitle: 'No se pudo cambiar la contraseña',
  mismatch: 'Las contraseñas nuevas no coinciden.',
  rulesTitle: 'La contraseña nueva debe tener',
  rulesError: 'La contraseña nueva no cumple todos los requisitos.',
};

/* El fondo y la tarjeta del ingreso, para otras pantallas de acceso que no
   son el ingreso: recuperar la contraseña, restablecerla con un enlace o
   confirmar un correo (2.2.0). Mismo logo, misma fachada según la hora.

     backdrop    como en LoginScreen
     systemName  nombre del sistema, bajo el logo
     title       el encabezado de la pantalla (h1)
     intro       un párrafo bajo el título
     children    el formulario o el mensaje
     footer      nodo bajo la tarjeta (volver al ingreso, ayuda) */
export function AuthScreen({ backdrop = 'auto', systemName, title, intro, children, footer }) {
  return (
    <Pantalla backdrop={backdrop}>
      <HrlLogo width={260} className="hrl-login__logo" />
      {systemName && <p className="hrl-login__subtitulo">{systemName}</p>}
      {title && <h1 className="hrl-login__titulo">{title}</h1>}
      {intro && <p className="hrl-login__intro">{intro}</p>}
      {children}
      {footer && <div className="hrl-login__pie">{footer}</div>}
    </Pantalla>
  );
}

/* La política de contraseña, comprobada mientras se escribe: cada regla dice
   si ya se cumple con un icono **y** con texto (no solo con color).

     rules  { label, test: (valor) => boolean }[]
     value  la contraseña nueva

   La regla real la impone el sistema que guarda la contraseña: esto solo
   ayuda a escribirla. */
export function PasswordRules({ rules = [], value = '', title = TEXTOS.rulesTitle }) {
  if (!rules.length) return null;
  return (
    <div className="hrl-login__reglas">
      <p className="hrl-login__reglas-titulo">{title}</p>
      <ul>
        {rules.map((r) => {
          const ok = Boolean(value) && r.test(value);
          return (
            <li key={r.label} className={ok ? 'hrl-login__regla--ok' : undefined}>
              <Icon name={ok ? 'sh-check' : 'sh-none'} size={14} />
              {r.label}
              <span className="hrl-oculto-visual">{ok ? ' (cumple)' : ' (falta)'}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Pantalla({ backdrop, children }) {
  const fondo = backdrop === 'auto' ? backdropForHour(new Date().getHours()) : backdrop;
  return (
    <div className={cx('hrl-nuevo', 'hrl-login', fondo && fondo !== 'none' && `hrl-login--${fondo}`)}>
      <Sprite />
      {/* La tarjeta es el contenido principal de la página de ingreso. */}
      <main className="hrl-login__tarjeta">{children}</main>
    </div>
  );
}

/* Ejecuta `accion` y devuelve el mensaje si falla; evita que el envío se repita mientras espera. */
function useEnvio() {
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const enviar = async (accion) => {
    setError(null);
    setEnviando(true);
    try {
      await accion();
    } catch (e) {
      setError(e?.message || String(e));
    } finally {
      setEnviando(false);
    }
  };
  return { error, setError, enviando, enviar };
}

/*   systemName  nombre del sistema, bajo el logo
     onSubmit    ({ username, password, remember }) => Promise; lanzar un Error muestra su mensaje
     labels      textos que sustituyen a los de fábrica (ver TEXTOS)
     footer      nodo bajo el formulario (versión, ayuda)
     remember    { label, hint?, defaultChecked? }: una casilla para mantener la
                 sesión iniciada, entre la contraseña y el botón (1.11.0-redesign.8).
                 Su valor llega en `onSubmit` como `remember`. Sin la prop no se
                 dibuja y `remember` llega en false: qué significa «mantener» lo
                 decide cada sistema (el kit no guarda sesiones). `hint` va debajo,
                 en texto de apoyo, no en un tooltip: en el ingreso tiene que leerse
                 sin buscarlo (p. ej. «No la marque en una computadora compartida»). */
export function LoginScreen({ systemName, onSubmit, backdrop = 'auto', labels, footer, remember }) {
  const t = { ...TEXTOS, ...labels };
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [recordar, setRecordar] = useState(Boolean(remember?.defaultChecked));
  const { error, enviando, enviar } = useEnvio();

  return (
    <Pantalla backdrop={backdrop}>
      <HrlLogo width={260} className="hrl-login__logo" />
      {systemName && <p className="hrl-login__subtitulo">{systemName}</p>}
      {/* Sin autoComplete="off": impedía que un gestor de contraseñas llenara
          el ingreso (WCAG 3.3.8, autenticación accesible). */}
      <form
        className="hrl-login__form"
        onSubmit={(e) => {
          e.preventDefault();
          enviar(() => onSubmit({ username: username.trim(), password, remember: Boolean(remember) && recordar }));
        }}
      >
        {error && <Alert tone="error" title={t.errorTitle}>{error}</Alert>}
        <Input label={t.username} required autoFocus autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
        <Input label={t.password} kind="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {remember && (
          <div className="hrl-login__recordar">
            <Checkbox label={remember.label} checked={recordar} onChange={setRecordar} />
            {remember.hint && <p className="hrl-login__recordar-ayuda">{remember.hint}</p>}
          </div>
        )}
        <Button type="submit" tone="cta" loading={enviando} loadingText={t.submitting} className="hrl-login__enviar">
          {t.submit}
        </Button>
      </form>
      {footer && <div className="hrl-login__pie">{footer}</div>}
    </Pantalla>
  );
}

/*   onSubmit    ({ current, next }) => Promise
     minLength   largo mínimo de la contraseña nueva (8 por defecto); solo se avisa en la etiqueta,
                 la regla real la impone el sistema que la guarda
     rules       (2.2.0) { label, test }[]: la política, comprobada en vivo bajo la contraseña
                 nueva (PasswordRules). Con reglas, no se envía hasta que se cumplen todas */
export function ChangePasswordScreen({ systemName, onSubmit, backdrop = 'auto', minLength = 8, labels, footer, rules }) {
  const t = { ...TEXTOS, ...labels };
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const { error, setError, enviando, enviar } = useEnvio();

  return (
    <Pantalla backdrop={backdrop}>
      <HrlLogo width={260} className="hrl-login__logo" />
      {systemName && <p className="hrl-login__subtitulo">{systemName}</p>}
      <h1 className="hrl-login__titulo">{t.changeTitle}</h1>
      <p className="hrl-login__intro">{t.changeIntro}</p>
      <form
        className="hrl-login__form"
        onSubmit={(e) => {
          e.preventDefault();
          if (next !== repeat) {
            setError(t.mismatch);
            return;
          }
          if (rules?.some((r) => !r.test(next))) {
            setError(t.rulesError);
            return;
          }
          enviar(() => onSubmit({ current, next }));
        }}
      >
        {error && <Alert tone="error" title={t.changeErrorTitle}>{error}</Alert>}
        <Input label={t.current} kind="password" required autoFocus autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
        <Input label={`${t.next} (mínimo ${minLength} caracteres)`} kind="password" required autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
        <PasswordRules rules={rules} value={next} title={t.rulesTitle} />
        <Input label={t.repeat} kind="password" required autoComplete="new-password" value={repeat} onChange={(e) => setRepeat(e.target.value)} />
        <Button type="submit" tone="cta" loading={enviando} loadingText={t.saving} className="hrl-login__enviar">
          {t.save}
        </Button>
      </form>
      {footer && <div className="hrl-login__pie">{footer}</div>}
    </Pantalla>
  );
}
