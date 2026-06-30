import api from './axios';

export const neighborhoodApi = {
  getMyNeighborhoods: () => api.get('/neighborhoods/me'),
  list: (params) => api.get('/neighborhoods', { params }),
  getById: (id) => api.get(`/neighborhoods/${id}`),
  create: (data) => api.post('/neighborhoods', data),
  join: (id) => api.post(`/neighborhoods/${id}/join`),
  leave: (id) => api.delete(`/neighborhoods/${id}/leave`),
};
