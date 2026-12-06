import { useEffect, useState } from 'react';
import { useAlert } from '../context/AlertContext.jsx';
import { reportsApi } from '../services/api.js';
import { errorMessage } from '../services/http.js';
import Icon from '../components/Icon.jsx';

export default function ReportsPage() {
  const alert = useAlert();
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    reportsApi.usersSummary().then(setSummary).catch((e) => alert.error('No pudimos generar el reporte', errorMessage(e)));
  }, [alert]);

  const download = () => {
    const lines = ['Perfil,Usuarios', ...summary.byRole.map((r) => `"${r.role}",${r.total}`)];
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'usuarios-por-perfil.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Reportes</h1>
          <p className="muted">Usuarios por perfil, con datos al momento de abrir esta página.</p>
        </div>
        {summary && (
          <button className="btn btn-primary" onClick={download}>
            <Icon name="download" size={18} /> Descargar CSV
          </button>
        )}
      </div>

      <div className="card table-card">
        <div className="table-scroll">
          <table className="table">
            <thead>
              <tr><th>Perfil</th><th className="num">Usuarios</th></tr>
            </thead>
            <tbody>
              {!summary && <tr><td colSpan={2} className="table-empty">Cargando…</td></tr>}
              {summary?.byRole.map((r) => (
                <tr key={r.role}><td>{r.role}</td><td className="num">{r.total}</td></tr>
              ))}
            </tbody>
            {summary && (
              <tfoot>
                <tr><th>Total</th><th className="num">{summary.total}</th></tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </>
  );
}
