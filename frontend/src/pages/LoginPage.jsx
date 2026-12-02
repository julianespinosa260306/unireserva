import { useState } from 'react';
import Alert from '../components/Alert.jsx';
import Field from '../components/Field.jsx';
import { api } from '../api.js';

const RULES = [
  'Horario de servicio: lunes a viernes, 7:00 a 21:00',
  'Hasta 2 horas por reservación',
  'Confirmación por correo electrónico',
];

/** Login screen (HU-01), based on screen 1 of the approved prototype. */
export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setNotice('');
    setLoading(true);
    try {
      const data = await api('/auth/login', { method: 'POST', body: { email, password } });
      onLogin(data, remember);
    } catch (requestError) {
      setError(requestError);
      setLoading(false);
    }
  };

  const emailError = error?.fields?.includes('email');

  return (
    <div className="login">
      <aside className="login-hero">
        <div className="brand brand-large">
          <span className="brand-mark">U</span>
          <span>UniReserva</span>
        </div>
        <div className="login-hero-text">
          <h1>Reserva cubículos, salas y laboratorios en menos de 2 minutos.</h1>
          <p>Consulta la disponibilidad en tiempo real y evita empalmes.</p>
          <ul>
            {RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </div>
      </aside>
      <section className="login-panel">
        <form className="card login-card" onSubmit={handleSubmit} noValidate>
          <h2>Iniciar sesión</h2>
          <p className="muted">Usa tu correo y contraseña institucionales.</p>
          <Alert>{error?.message}</Alert>
          <Alert type="info">{notice}</Alert>
          <Field
            label="Correo institucional"
            htmlFor="email"
            error={emailError ? 'Ingrese un correo del dominio institucional' : ''}
          >
            <input
              id="email"
              type="text"
              inputMode="email"
              autoComplete="username"
              placeholder="nombre@potros.itson.edu.mx"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>
          <Field label="Contraseña" htmlFor="password">
            <div className="input-with-action">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <button type="button" className="link" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
          </Field>
          <div className="login-options">
            <label className="checkbox">
              <input
                type="checkbox"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
              />
              Mantener la sesión iniciada
            </label>
            <button
              type="button"
              className="link"
              onClick={() =>
                setNotice('Para recuperar tu contraseña acude a la mesa de ayuda de ITSON.')
              }
            >
              ¿Olvidaste tu contraseña?
            </button>
          </div>
          <button type="submit" className="button button-block" disabled={loading}>
            {loading ? 'Validando…' : 'Iniciar sesión'}
          </button>
        </form>
      </section>
    </div>
  );
}
