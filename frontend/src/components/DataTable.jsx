import { useMemo, useState } from 'react';
import Icon from './Icon.jsx';

const PAGE_SIZES = [5, 10, 25, 50];

function pageList(current, total) {
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push('gap-' + p);
    out.push(p);
  });
  return out;
}

/**
 * Tabla con buscador, selector de registros por página y paginación al pie.
 * columns: [{ key, label, value?(row), render?(row), className? }]
 */
export default function DataTable({ columns, rows, loading, empty = 'No hay registros para mostrar.' }) {
  const [query, setQuery] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      columns
        .map((c) => (c.value ? c.value(row) : row[c.key]))
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [rows, columns, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, totalPages);
  const start = (current - 1) * pageSize;
  const visible = filtered.slice(start, start + pageSize);

  return (
    <div className="card table-card">
      <div className="table-toolbar">
        <label className="page-size">
          Mostrar
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
          >
            {PAGE_SIZES.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          registros
        </label>
        <div className="search">
          <Icon name="search" size={18} />
          <input
            type="search"
            placeholder="Buscar…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            aria-label="Buscar en la tabla"
          />
        </div>
      </div>

      <div className="table-scroll">
        <table className="table">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} className={c.className}>{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={columns.length} className="table-empty">Cargando…</td></tr>
            )}
            {!loading && visible.length === 0 && (
              <tr><td colSpan={columns.length} className="table-empty">{query ? 'Ningún registro coincide con tu búsqueda.' : empty}</td></tr>
            )}
            {!loading &&
              visible.map((row) => (
                <tr key={row.id}>
                  {columns.map((c) => (
                    <td key={c.key} className={c.className}>{c.render ? c.render(row) : row[c.key]}</td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <div className="table-foot">
        <span className="muted">
          {filtered.length === 0
            ? 'Sin registros'
            : `Mostrando ${start + 1}–${Math.min(start + pageSize, filtered.length)} de ${filtered.length}`}
        </span>
        <nav className="pager" aria-label="Paginación">
          <button disabled={current === 1} onClick={() => setPage(current - 1)}>Anterior</button>
          {pageList(current, totalPages).map((p) =>
            typeof p === 'string' ? (
              <span key={p} className="pager-gap">…</span>
            ) : (
              <button key={p} className={p === current ? 'active' : ''} onClick={() => setPage(p)} aria-current={p === current ? 'page' : undefined}>
                {p}
              </button>
            )
          )}
          <button disabled={current === totalPages} onClick={() => setPage(current + 1)}>Siguiente</button>
        </nav>
      </div>
    </div>
  );
}
