import { useAuth } from '../context/AuthContext.jsx';
import { initials } from '../utils/permissions.js';
import Modal from './Modal.jsx';
import PermissionMatrix from './PermissionMatrix.jsx';

export default function ProfileModal({ onClose }) {
  const { user, catalog } = useAuth();

  return (
    <Modal
      title="Mi perfil"
      onClose={onClose}
      size="lg"
      footer={<button className="btn btn-primary" onClick={onClose}>Cerrar</button>}
    >
      <div className="profile-head">
        <div className="avatar avatar-lg">{initials(user.fullName)}</div>
        <div>
          <h3>{user.fullName}</h3>
          <p className="muted">@{user.username} · {user.email}</p>
          <span className="badge badge-brand">{user.roleName}</span>
        </div>
      </div>
      <h4 className="section-title">Lo que puedes hacer</h4>
      <PermissionMatrix catalog={catalog} value={user.permissions} readOnly onChange={() => {}} />
    </Modal>
  );
}
