import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useAlert } from '../context/AlertContext.jsx';
import { rolesApi } from '../services/api.js';
import { errorMessage } from '../services/http.js';
import DataTable from '../components/DataTable.jsx';
import Icon from '../components/Icon.jsx';
import Modal from '../components/Modal.jsx';
import PermissionMatrix from '../components/PermissionMatrix.jsx';

function RoleFormModal({ role, onClose, onSaved }) {
  const { catalog } = useAuth();
  const alert = useAlert();
  const editing = Boolean(role?.id);
  const [form, setForm] = useState({
    name: role?.name ?? '',
    description: role?.description ?? '',
    active: role?.active ?? true,
    permissions: role?.permissions ?? [],
  });
  const [busy, setBusy] = useState(false);

  const set = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      editing ? await rolesApi.update(role.id, form) : await rolesApi.create(form);
      alert.success(editing ? 'Perfil actualizado' : 'Perfil creado', `El perfil ${form.name} quedó guardado.`);
      onSaved();
    } catch (error) {
      setBusy(false);
      alert.error('No se pudo guardar el perfil', errorMessage(error));
    }
  };

  return (
    <Modal
      title={editing ? 'Editar perfil' : 'Nuevo perfil'}
      subtitle="Define qué puede hacer quien tenga este perfil en cada módulo."
      size="lg"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button form="role-form" className="btn btn-primary" disabled={busy}>
            {editing ? 'Guardar cambios' : 'Crear perfil'}
          </button>
        </>
      }
    >
      <form id="role-form" className="form-grid" onSubmit={submit}>
        <div className="field">
          <label htmlFor="rname">Nombre</label>
          <input id="rname" required maxLength={60} value={form.name} onChange={set('name')} />
        </div>
        <div className="field">
          <label htmlFor="rdesc">Descripción</label>
          <input id="rdesc" maxLength={200} value={form.description} onChange={set('description')} />
        </div>
        <label className="check span-2">
          <input type="checkbox" checked={form.active} onChange={set('active')} />
          Perfil activo (los usuarios con un perfil inactivo no pueden entrar)
        </label>
        <div className="span-2">
          <h4 className="section-title">Permisos</h4>
          <PermissionMatrix
            catalog={catalog}
            value={form.permissions}
            onChange={(permissions) => setForm((f) => ({ ...f, permissions }))}
          />
        </div>
      </form>
    </Modal>
  );
}

export default function RolesPage() {
  const { can } = useAuth();
  const alert = useAlert();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    try {
      setRows(await rolesApi.list());
    } catch (error) {
      alert.error('No pudimos cargar los perfiles', errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [alert]);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (role) => {
    const ok = await alert.confirm({
      title: '¿Eliminar perfil?',
      text: `Se eliminará el perfil ${role.name}. Esta acción no se puede deshacer.`,
      confirmText: 'Sí, eliminar',
      danger: true,
    });
    if (!ok) return;
    try {
      await rolesApi.remove(role.id);
      alert.success('Perfil eliminado', `El perfil ${role.name} ya no existe.`);
      load();
    } catch (error) {
      alert.error('No se pudo eliminar', errorMessage(error));
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Perfil',
      render: (r) => (
        <>
          <strong>{r.name}</strong> {r.system && <span className="badge badge-off">Sistema</span>}
        </>
      ),
    },
    { key: 'description', label: 'Descripción', value: (r) => r.description ?? '', render: (r) => r.description || <span className="muted">—</span> },
    { key: 'permissions', label: 'Permisos', value: (r) => String(r.permissions.length), render: (r) => `${r.permissions.length} activos` },
    {
      key: 'active',
      label: 'Estado',
      value: (r) => (r.active ? 'Activo' : 'Inactivo'),
      render: (r) => <span className={`badge ${r.active ? 'badge-ok' : 'badge-off'}`}>{r.active ? 'Activo' : 'Inactivo'}</span>,
    },
  ];
  if (can('ROLES', 'UPDATE') || can('ROLES', 'DELETE')) {
    columns.push({
      key: 'actions',
      label: 'Acciones',
      className: 'actions',
      value: () => '',
      render: (r) =>
        r.system ? (
          <span className="muted">Protegido</span>
        ) : (
          <>
            {can('ROLES', 'UPDATE') && (
              <button className="icon-btn" title="Editar" aria-label={`Editar ${r.name}`} onClick={() => setEditing(r)}>
                <Icon name="edit" size={18} />
              </button>
            )}
            {can('ROLES', 'DELETE') && (
              <button className="icon-btn danger" title="Eliminar" aria-label={`Eliminar ${r.name}`} onClick={() => remove(r)}>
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
          <h1>Perfiles</h1>
          <p className="muted">Los permisos de cada módulo se asignan por perfil.</p>
        </div>
        {can('ROLES', 'CREATE') && (
          <button className="btn btn-primary" onClick={() => setEditing({})}>
            <Icon name="plus" size={18} /> Nuevo perfil
          </button>
        )}
      </div>
      <DataTable columns={columns} rows={rows} loading={loading} empty="Aún no hay perfiles." />
      {editing && (
        <RoleFormModal
          role={editing}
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
