import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import { RequireAuth, RequireModule } from './components/ProtectedRoute.jsx';
import AppLayout from './components/AppLayout.jsx';
import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import UsersPage from './pages/UsersPage.jsx';
import RolesPage from './pages/RolesPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <div className="splash">Cargando…</div>;

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
        <Route index element={<DashboardPage />} />
        <Route path="usuarios" element={<RequireModule module="USERS"><UsersPage /></RequireModule>} />
        <Route path="perfiles" element={<RequireModule module="ROLES"><RolesPage /></RequireModule>} />
        <Route path="reportes" element={<RequireModule module="REPORTS"><ReportsPage /></RequireModule>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
