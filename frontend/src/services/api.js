import http from './http.js';

const data = (promise) => promise.then((response) => response.data);

export const authApi = {
  login: (body) => data(http.post('/auth/login', body)),
  me: () => data(http.get('/auth/me')),
};

export const catalogApi = {
  permissions: () => data(http.get('/catalog/permissions')),
};

export const usersApi = {
  list: () => data(http.get('/users')),
  create: (body) => data(http.post('/users', body)),
  update: (id, body) => data(http.put(`/users/${id}`, body)),
  remove: (id) => http.delete(`/users/${id}`),
};

export const rolesApi = {
  list: () => data(http.get('/roles')),
  options: () => data(http.get('/roles/options')),
  create: (body) => data(http.post('/roles', body)),
  update: (id, body) => data(http.put(`/roles/${id}`, body)),
  remove: (id) => http.delete(`/roles/${id}`),
};

export const reportsApi = {
  usersSummary: () => data(http.get('/reports/users-summary')),
};
