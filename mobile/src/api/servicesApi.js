import api from './axios';

export const servicesApi = {
  getServices: (params) => api.get('/services', { params }),
  getService: (id) => api.get(`/services/${id}`),
  createService: (data) => api.post('/services', data),
  addImages: (id, formData) =>
    api.post(`/services/${id}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  updateService: (id, data) => api.patch(`/services/${id}`, data),
};
