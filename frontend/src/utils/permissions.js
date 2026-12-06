export const ACTIONS = ['CREATE', 'LIST', 'UPDATE', 'DELETE'];

export const ACTION_LABELS = {
  CREATE: 'Crear',
  LIST: 'Listar',
  UPDATE: 'Editar',
  DELETE: 'Eliminar',
};

export const code = (module, action) => `${module}:${action}`;

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
