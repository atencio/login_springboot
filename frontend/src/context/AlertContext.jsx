import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AlertIcon from '../components/AlertIcon.jsx';

const AlertContext = createContext(null);

/**
 * Alertas modales tipo SweetAlert. Todas devuelven una promesa:
 *   await alert.confirm({ title, text, confirmText, danger })  -> true | false
 *   alert.success('Listo', 'Usuario creado')                    (se cierra sola)
 *   alert.error / alert.info / alert.warning
 */
export function AlertProvider({ children }) {
  const [dialog, setDialog] = useState(null);
  const confirmRef = useRef(null);

  const open = useCallback(
    (config) => new Promise((resolve) => setDialog({ ...config, resolve })),
    []
  );

  const close = useCallback(
    (result) => {
      dialog?.resolve(result);
      setDialog(null);
    },
    [dialog]
  );

  useEffect(() => {
    if (!dialog) return undefined;
    // En fase de captura para que Escape cierre la alerta y no el modal que haya debajo.
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close(false);
      }
    };
    document.addEventListener('keydown', onKey, true);
    confirmRef.current?.focus();
    const timer = dialog.timer ? setTimeout(() => close(true), dialog.timer) : null;
    return () => {
      document.removeEventListener('keydown', onKey, true);
      if (timer) clearTimeout(timer);
    };
  }, [dialog, close]);

  const api = useMemo(
    () => ({
      success: (title, text) => open({ type: 'success', title, text, timer: 1800 }),
      error: (title, text) => open({ type: 'error', title, text }),
      info: (title, text) => open({ type: 'info', title, text }),
      warning: (title, text) => open({ type: 'warning', title, text }),
      confirm: ({ title, text, confirmText = 'Sí, continuar', cancelText = 'Cancelar', danger = false }) =>
        open({ type: danger ? 'warning' : 'question', title, text, confirm: true, confirmText, cancelText, danger }),
    }),
    [open]
  );

  return (
    <AlertContext.Provider value={api}>
      {children}
      {dialog && (
        <div
          className="swal-backdrop"
          onMouseDown={(e) => e.target === e.currentTarget && close(false)}
        >
          <div className="swal" role="alertdialog" aria-modal="true" aria-labelledby="swal-title">
            <AlertIcon type={dialog.type} />
            <h2 id="swal-title">{dialog.title}</h2>
            {dialog.text && <p>{dialog.text}</p>}
            <div className="swal-actions">
              {dialog.confirm && (
                <button className="btn btn-ghost" onClick={() => close(false)}>
                  {dialog.cancelText}
                </button>
              )}
              <button
                ref={confirmRef}
                className={`btn ${dialog.danger ? 'btn-danger' : 'btn-primary'}`}
                onClick={() => close(true)}
              >
                {dialog.confirm ? dialog.confirmText : 'Entendido'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AlertContext.Provider>
  );
}

export const useAlert = () => useContext(AlertContext);
