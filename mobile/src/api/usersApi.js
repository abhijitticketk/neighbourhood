import api from './axios';

export const usersApi = {
  getMe: () => api.get('/users/me'),
  updateMe: (data) => api.patch('/users/me', data),
  uploadAvatar: (formData) =>
    api.post('/users/me/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  deleteAvatar: () => api.delete('/users/me/avatar'),
  getUser: (id) => api.get(`/users/${id}`),

  getMyNeighborhoods: () => api.get('/neighborhoods/me'),
  getNeighborhoods: (params) => api.get('/neighborhoods', { params }),
  joinNeighborhood: (id) => api.post(`/neighborhoods/${id}/join`),
  leaveNeighborhood: (id) => api.delete(`/neighborhoods/${id}/leave`),
  createNeighborhood: (data) => api.post('/neighborhoods', data),

  createReport: (data) => api.post('/reports', data),
};
