import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useAlert } from '../context/AlertContext.jsx';
import { errorMessage } from '../services/http.js';
import Icon from '../components/Icon.jsx';
import Logo from '../components/Logo.jsx';

const NODES = [
  [90, 140], [250, 90], [430, 170], [520, 340], [350, 400],
  [150, 330], [240, 560], [460, 600], [110, 700],
];
const LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [1, 4], [4, 6], [6, 7], [3, 7], [5, 6], [6, 8]];

function Network() {
  return (
    <svg className="network" viewBox="0 0 600 800" aria-hidden="true">
      {LINKS.map(([a, b]) => (
        <line key={`${a}-${b}`} x1={NODES[a][0]} y1={NODES[a][1]} x2={NODES[b][0]} y2={NODES[b][1]} />
      ))}
      {NODES.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === 4 ? 13 : 6} className={i === 4 ? 'hub' : ''} />
      ))}
    </svg>
  );
}

export default function LoginPage() {
  const { login } = useAuth();
  const alert = useAlert();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ username: '', password: '' });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await login(form.username, form.password);
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (error) {
      setBusy(false);
      alert.error('No pudimos iniciar sesión', errorMessage(error));
    }
  };

  return (
    <div className="auth">
      <section className="auth-form-side">
        <div className="auth-brand">
          <Logo size={34} />
          <span>Nexo Admin</span>
        </div>
        <form className="auth-form" onSubmit={submit}>
          <h1>Inicia sesión</h1>
          <p className="muted">Usa tu usuario y contraseña para entrar al panel.</p>

          <div className="field">
            <label htmlFor="username">Usuario</label>
            <input id="username" autoComplete="username" autoFocus required value={form.username} onChange={set('username')} />
          </div>
          <div className="field">
            <label htmlFor="password">Contraseña</label>
            <div className="input-affix">
              <input
                id="password"
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={form.password}
                onChange={set('password')}
              />
              <button type="button" className="icon-btn" onClick={() => setShow((s) => !s)} aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
                <Icon name={show ? 'eyeOff' : 'eye'} size={18} />
              </button>
            </div>
          </div>
          <button className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Entrando…' : 'Entrar'}
          </button>
        </form>
        <p className="auth-foot muted">© {new Date().getFullYear()} Nexo Admin</p>
      </section>

      <section className="auth-story-side">
        <Network />
        <div className="story-copy">
          <h2>Cada persona ve y hace solo lo que le corresponde.</h2>
          <p>Usuarios, perfiles, permisos y reportes en un solo lugar.</p>
        </div>
      </section>
    </div>
  );
}
