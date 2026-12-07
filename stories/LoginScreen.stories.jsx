import { AuthScreen, Button, ChangePasswordScreen, Input, LOGIN_BACKDROPS, LoginScreen } from '../src/index.js';

export default { title: 'Composición / Pantallas de acceso' };

const enviar = async ({ username }) => {
  await new Promise((r) => setTimeout(r, 600));
  if (username !== 'demo') throw new Error('Usuario o contraseña incorrectos.');
};

/* Sin `backdrop`, la fachada sigue la hora del equipo. */
export const PorHora = () => <LoginScreen systemName="Sistema de ejemplo" onSubmit={enviar} />;

export const SinFondo = () => <LoginScreen systemName="Sistema de ejemplo" backdrop="none" onSubmit={enviar} />;

/* Los seis tramos: amanecer, mañana, tarde, atardecer, noche iluminada y noche. */
export const Fachadas = () => (
  <div style={{ display: 'grid', gap: 0 }}>
    {LOGIN_BACKDROPS.map((b) => (
      <LoginScreen key={b} backdrop={b} systemName={`Fondo: ${b}`} onSubmit={enviar} />
    ))}
  </div>
);

export const CambioDeContrasena = () => (
  <ChangePasswordScreen systemName="Sistema de ejemplo" onSubmit={async () => {}} />
);

/* Otras pantallas de acceso (2.2.0): el mismo fondo y la misma tarjeta. */
export const RecuperarContrasena = () => (
  <AuthScreen
    systemName="Oficina de Apoyo a la Docencia e Investigación"
    title="Recuperar la contraseña"
    intro="Escribe tu correo institucional y te enviaremos un enlace para restablecerla."
    footer={<a href="#ingreso">Volver al ingreso</a>}
  >
    <form className="hrl-login__form" onSubmit={(e) => e.preventDefault()}>
      <Input label="Correo institucional" autoComplete="email" required />
      <Button type="submit" className="hrl-login__enviar">Enviar enlace</Button>
    </form>
  </AuthScreen>
);

export const CambioConPolitica = () => (
  <ChangePasswordScreen
    systemName="OADI"
    minLength={10}
    rules={[
      { label: 'Al menos 10 caracteres', test: (v) => v.length >= 10 },
      { label: 'Una letra mayúscula', test: (v) => /[A-ZÁÉÍÓÚÑ]/.test(v) },
      { label: 'Un número', test: (v) => /\d/.test(v) },
    ]}
    onSubmit={async () => {}}
  />
);
