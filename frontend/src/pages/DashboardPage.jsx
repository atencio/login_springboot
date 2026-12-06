import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { reportsApi } from '../services/api.js';
import { ACTIONS, ACTION_LABELS, code } from '../utils/permissions.js';

export default function DashboardPage() {
  const { user, catalog, can } = useAuth();
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    if (can('REPORTS', 'LIST')) reportsApi.usersSummary().then(setSummary).catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const firstName = user.fullName.split(' ')[0];
  const max = summary ? Math.max(1, ...summary.byRole.map((r) => r.total)) : 1;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Hola, {firstName}</h1>
          <p className="muted">Estás conectado con el perfil {user.roleName}.</p>
        </div>
      </div>

      {summary && (
        <>
          <div className="stats">
            <div className="card stat"><span className="muted">Usuarios</span><strong>{summary.total}</strong></div>
            <div className="card stat stat-ok"><span className="muted">Activos</span><strong>{summary.active}</strong></div>
            <div className="card stat stat-off"><span className="muted">Inactivos</span><strong>{summary.inactive}</strong></div>
          </div>
          <div className="card block">
            <h3>Usuarios por perfil</h3>
            <ul className="bars">
              {summary.byRole.map((r) => (
                <li key={r.role}>
                  <span>{r.role}</span>
                  <div className="bar"><i style={{ width: `${(r.total / max) * 100}%` }} /></div>
                  <b>{r.total}</b>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      <div className="card block">
        <h3>Tus accesos</h3>
        <ul className="access-list">
          {catalog.map((module) => {
            const allowed = ACTIONS.filter((a) => user.permissions.includes(code(module.key, a)));
            return (
              <li key={module.key}>
                <strong>{module.label}</strong>
                <span className="chips">
                  {allowed.length === 0 && <span className="muted">Sin acceso</span>}
                  {allowed.map((a) => (
                    <span key={a} className="chip">{ACTION_LABELS[a]}</span>
                  ))}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
