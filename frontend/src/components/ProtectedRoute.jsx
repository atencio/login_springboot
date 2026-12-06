import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Icon from './Icon.jsx';

export function RequireAuth({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}

export function RequireModule({ module, children }) {
  const { can } = useAuth();
  if (!can(module, 'LIST')) {
    return (
      <div className="card empty-state">
        <Icon name="lock" size={28} />
        <h2>No tienes acceso a esta sección</h2>
        <p className="muted">Pide a un administrador que active el permiso en tu perfil.</p>
      </div>
    );
  }
  return children;
}
