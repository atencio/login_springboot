import { ACTIONS, ACTION_LABELS, code } from '../utils/permissions.js';

/** Matriz módulo × acción con interruptores. `value` es un arreglo de códigos como "USERS:CREATE". */
export default function PermissionMatrix({ catalog, value, onChange, readOnly = false }) {
  const selected = new Set(value);

  const toggle = (permission) => {
    const next = new Set(selected);
    next.has(permission) ? next.delete(permission) : next.add(permission);
    onChange([...next]);
  };

  const setAll = (on) =>
    onChange(on ? catalog.flatMap((m) => m.actions.map((a) => code(m.key, a))) : []);

  return (
    <div className="matrix">
      {!readOnly && (
        <div className="matrix-tools">
          <button type="button" className="link" onClick={() => setAll(true)}>Marcar todo</button>
          <span aria-hidden="true">|</span>
          <button type="button" className="link" onClick={() => setAll(false)}>Quitar todo</button>
        </div>
      )}
      <table className="table matrix-table">
        <thead>
          <tr>
            <th>Módulo</th>
            {ACTIONS.map((a) => (
              <th key={a} className="center">{ACTION_LABELS[a]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {catalog.map((module) => (
            <tr key={module.key}>
              <td><strong>{module.label}</strong></td>
              {ACTIONS.map((action) => {
                if (!module.actions.includes(action)) {
                  return <td key={action} className="center muted">—</td>;
                }
                const permission = code(module.key, action);
                return (
                  <td key={action} className="center">
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={selected.has(permission)}
                        disabled={readOnly}
                        onChange={() => toggle(permission)}
                        aria-label={`${ACTION_LABELS[action]} ${module.label}`}
                      />
                      <span />
                    </label>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
