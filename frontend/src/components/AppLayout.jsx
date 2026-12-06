import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useAlert } from '../context/AlertContext.jsx';
import { initials } from '../utils/permissions.js';
import Icon from './Icon.jsx';
import Logo from './Logo.jsx';
import ProfileModal from './ProfileModal.jsx';

const GROUPS = [
  { title: 'General', items: [{ to: '/', label: 'Inicio', icon: 'home', end: true }] },
  {
    title: 'Administración',
    items: [
      { to: '/usuarios', label: 'Usuarios', icon: 'users', module: 'USERS' },
      { to: '/perfiles', label: 'Perfiles', icon: 'shield', module: 'ROLES' },
    ],
  },
  { title: 'Análisis', items: [{ to: '/reportes', label: 'Reportes', icon: 'chart', module: 'REPORTS' }] },
];

const COLLAPSE_KEY = 'nexo.sidebar.collapsed';

export default function AppLayout() {
  const { user, can, logout } = useAuth();
  const alert = useAlert();
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === '1');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onClick = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenuOpen(false);
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const toggleSidebar = () => {
    if (window.innerWidth < 900) {
      setMobileOpen((open) => !open);
      return;
    }
    setCollapsed((value) => {
      localStorage.setItem(COLLAPSE_KEY, value ? '0' : '1');
      return !value;
    });
  };

  const confirmLogout = async () => {
    setMenuOpen(false);
    const ok = await alert.confirm({
      title: '¿Cerrar sesión?',
      text: 'Tendrás que ingresar de nuevo para continuar.',
      confirmText: 'Cerrar sesión',
    });
    if (ok) logout();
  };

  return (
    <div className={`app${collapsed ? ' collapsed' : ''}${mobileOpen ? ' mobile-open' : ''}`}>
      <aside className="sidebar" aria-label="Menú principal">
        <div className="brand">
          <Logo />
          <span className="brand-name">Nexo Admin</span>
        </div>
        <nav>
          {GROUPS.map((group) => {
            const items = group.items.filter((item) => !item.module || can(item.module, 'LIST'));
            if (items.length === 0) return null;
            return (
              <div className="nav-group" key={group.title}>
                <p className="nav-title">{group.title}</p>
                {items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    title={item.label}
                    className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                    onClick={() => setMobileOpen(false)}
                  >
                    <Icon name={item.icon} />
                    <span className="nav-label">{item.label}</span>
                  </NavLink>
                ))}
              </div>
            );
          })}
        </nav>
      </aside>
      <div className="scrim" onClick={() => setMobileOpen(false)} />

      <div className="main">
        <header className="topbar">
          <button className="icon-btn" onClick={toggleSidebar} aria-label="Mostrar u ocultar el menú">
            <Icon name="menu" />
          </button>
          <div className="user-menu" ref={menuRef}>
            <button className="user-btn" onClick={() => setMenuOpen((o) => !o)} aria-haspopup="menu" aria-expanded={menuOpen}>
              <span className="avatar">{initials(user.fullName)}</span>
              <span className="user-info">
                <strong>{user.fullName}</strong>
                <small>{user.roleName}</small>
              </span>
              <Icon name="chevron" size={16} />
            </button>
            {menuOpen && (
              <div className="dropdown" role="menu">
                <button role="menuitem" onClick={() => { setMenuOpen(false); setProfileOpen(true); }}>
                  <Icon name="user" size={18} /> Mi perfil
                </button>
                <button role="menuitem" onClick={confirmLogout}>
                  <Icon name="logout" size={18} /> Cerrar sesión
                </button>
              </div>
            )}
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>

      {profileOpen && <ProfileModal onClose={() => setProfileOpen(false)} />}
    </div>
  );
}
