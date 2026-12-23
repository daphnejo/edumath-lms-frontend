import api from './axios';

const adminApi = {
  getOverview: () => api.get('/admin-panel/overview/'),
  getUsers: (params) => api.get('/admin-panel/users/', { params }),
  updateUser: (id, data) => api.patch(`/admin-panel/users/${id}/`, data),
  getResults: (params) => api.get('/admin-panel/results/', { params }),
  getContent: () => api.get('/admin-panel/content/'),
};

export default adminApi;
