import api from './axios';

export const authApi = {
  verify: (idToken) =>
    api.post('/auth/verify', { idToken, deviceType: 'web' }),
};

export const adminApi = {
  getStats: () => api.get('/admin/stats'),

  getReports: (params) => api.get('/admin/reports', { params }),
  reviewReport: (id, status) => api.patch(`/admin/reports/${id}`, { status }),

  getUsers: (params) => api.get('/admin/users', { params }),
  updateUser: (id, data) => api.patch(`/admin/users/${id}`, data),
};
