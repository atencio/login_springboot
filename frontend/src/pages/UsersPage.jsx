import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useAlert } from '../context/AlertContext.jsx';
import { rolesApi, usersApi } from '../services/api.js';
import { errorMessage } from '../services/http.js';
import DataTable from '../components/DataTable.jsx';
import Icon from '../components/Icon.jsx';
import Modal from '../components/Modal.jsx';

function UserFormModal({ user, roles, onClose, onSaved }) {
  const alert = useAlert();
  const editing = Boolean(user?.id);
  const [form, setForm] = useState({
    fullName: user?.fullName ?? '',
    username: user?.username ?? '',
    email: user?.email ?? '',
    password: '',
    roleId: user?.roleId ?? '',
    active: user?.active ?? true,
  });
  const [busy, setBusy] = useState(false);

  // El perfil actual puede estar inactivo y no venir en las opciones: se agrega para no perderlo.
  const options = useMemo(() => {
    if (editing && !roles.some((r) => r.id === user.roleId)) {
      return [...roles, { id: user.roleId, name: `${user.roleName} (inactivo)` }];
    }
    return roles;
  }, [roles, editing, user]);

  const set = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const body = { ...form, roleId: Number(form.roleId) };
    if (!body.password) delete body.password;
    try {
      editing ? await usersApi.update(user.id, body) : await usersApi.create(body);
      alert.success(editing ? 'Usuario actualizado' : 'Usuario creado', `${form.fullName} quedó guardado.`);
      onSaved();
    } catch (error) {
      setBusy(false);
      alert.error('No se pudo guardar el usuario', errorMessage(error));
    }
  };

  return (
    <Modal
      title={editing ? 'Editar usuario' : 'Nuevo usuario'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button form="user-form" className="btn btn-primary" disabled={busy}>
            {editing ? 'Guardar cambios' : 'Crear usuario'}
          </button>
        </>
      }
    >
      <form id="user-form" className="form-grid" onSubmit={submit}>
        <div className="field span-2">
          <label htmlFor="fullName">Nombre completo</label>
          <input id="fullName" required maxLength={120} value={form.fullName} onChange={set('fullName')} />
        </div>
        <div className="field">
          <label htmlFor="uname">Usuario</label>
          <input id="uname" required minLength={3} maxLength={40} pattern="[a-zA-Z0-9._\-]+" title="Letras, números, punto, guion y guion bajo" value={form.username} onChange={set('username')} />
        </div>
        <div className="field">
          <label htmlFor="email">Correo</label>
          <input id="email" type="email" required maxLength={120} value={form.email} onChange={set('email')} />
        </div>
        <div className="field">
          <label htmlFor="pwd">{editing ? 'Nueva contraseña' : 'Contraseña'}</label>
          <input
            id="pwd"
            type="password"
            autoComplete="new-password"
            required={!editing}
            minLength={8}
            maxLength={72}
            placeholder={editing ? 'Déjala vacía para conservar la actual' : 'Mínimo 8 caracteres'}
            value={form.password}
            onChange={set('password')}
          />
        </div>
        <div className="field">
          <label htmlFor="role">Perfil</label>
          <select id="role" required value={form.roleId} onChange={set('roleId')}>
            <option value="" disabled>Elige un perfil</option>
            {options.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </div>
        <label className="check span-2">
          <input type="checkbox" checked={form.active} onChange={set('active')} />
          Usuario activo (puede iniciar sesión)
        </label>
      </form>
    </Modal>
  );
}

export default function UsersPage() {
  const { can } = useAuth();
  const alert = useAlert();
  const [rows, setRows] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    try {
      setRows(await usersApi.list());
    } catch (error) {
      alert.error('No pudimos cargar los usuarios', errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [alert]);

  useEffect(() => {
    load();
    if (can('USERS', 'CREATE') || can('USERS', 'UPDATE')) {
      rolesApi.options().then(setRoles).catch(() => {});
    }
  }, [load]); // eslint-disable-line react-hooks/exhaustive-deps

  const remove = async (user) => {
    const ok = await alert.confirm({
      title: '¿Eliminar usuario?',
      text: `Se eliminará a ${user.fullName}. Esta acción no se puede deshacer.`,
      confirmText: 'Sí, eliminar',
      danger: true,
    });
    if (!ok) return;
    try {
      await usersApi.remove(user.id);
      alert.success('Usuario eliminado', `${user.fullName} ya no tiene acceso.`);
      load();
    } catch (error) {
      alert.error('No se pudo eliminar', errorMessage(error));
    }
  };

  const columns = [
    { key: 'fullName', label: 'Nombre' },
    { key: 'username', label: 'Usuario' },
    { key: 'email', label: 'Correo' },
    { key: 'roleName', label: 'Perfil', render: (u) => <span className="badge badge-brand">{u.roleName}</span> },
    {
      key: 'active',
      label: 'Estado',
      value: (u) => (u.active ? 'Activo' : 'Inactivo'),
      render: (u) => <span className={`badge ${u.active ? 'badge-ok' : 'badge-off'}`}>{u.active ? 'Activo' : 'Inactivo'}</span>,
    },
  ];
  if (can('USERS', 'UPDATE') || can('USERS', 'DELETE')) {
    columns.push({
      key: 'actions',
      label: 'Acciones',
      className: 'actions',
      value: () => '',
      render: (u) => (
        <>
          {can('USERS', 'UPDATE') && (
            <button className="icon-btn" title="Editar" aria-label={`Editar ${u.fullName}`} onClick={() => setEditing(u)}>
              <Icon name="edit" size={18} />
            </button>
          )}
          {can('USERS', 'DELETE') && (
            <button className="icon-btn danger" title="Eliminar" aria-label={`Eliminar ${u.fullName}`} onClick={() => remove(u)}>
              <Icon name="trash" size={18} />
            </button>
          )}
        </>
      ),
    });
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Usuarios</h1>
          <p className="muted">Quién puede entrar al panel y con qué perfil.</p>
        </div>
        {can('USERS', 'CREATE') && (
          <button className="btn btn-primary" onClick={() => setEditing({})}>
            <Icon name="plus" size={18} /> Nuevo usuario
          </button>
        )}
      </div>
      <DataTable columns={columns} rows={rows} loading={loading} empty="Aún no hay usuarios." />
      {editing && (
        <UserFormModal
          user={editing}
          roles={roles}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </>
  );
}
