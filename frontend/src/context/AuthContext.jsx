import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi, catalogApi } from '../services/api.js';
import { setUnauthorizedHandler, tokenStore } from '../services/http.js';
import { useAlert } from './AlertContext.jsx';
import { code } from '../utils/permissions.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const alert = useAlert();
  const [user, setUser] = useState(null);
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(Boolean(tokenStore.get()));

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  // Si el servidor responde 401 con una sesión abierta, se cierra y se avisa con un modal.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (!tokenStore.get()) return;
      logout();
      alert.info('Tu sesión terminó', 'Inicia sesión de nuevo para continuar.');
    });
  }, [logout, alert]);

  // Al recargar la página, recupera la sesión desde el token guardado.
  useEffect(() => {
    if (!tokenStore.get()) return undefined;
    let alive = true;
    Promise.all([authApi.me(), catalogApi.permissions()])
      .then(([me, modules]) => {
        if (!alive) return;
        setUser(me);
        setCatalog(modules);
      })
      .catch(() => tokenStore.clear())
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const login = useCallback(async (username, password) => {
    const response = await authApi.login({ username, password });
    tokenStore.set(response.token);
    setCatalog(await catalogApi.permissions());
    setUser(response.user);
  }, []);

  const value = useMemo(
    () => ({
      user,
      catalog,
      loading,
      login,
      logout,
      can: (module, action) => Boolean(user?.permissions.includes(code(module, action))),
    }),
    [user, catalog, loading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
