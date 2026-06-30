import api from './axios';

export const marketplaceApi = {
  getListings: (params) => api.get('/marketplace', { params }),
  getListing: (id) => api.get(`/marketplace/${id}`),
  createListing: (data) => api.post('/marketplace', data),
  addImages: (id, formData) =>
    api.post(`/marketplace/${id}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  updateListing: (id, data) => api.patch(`/marketplace/${id}`, data),
  deleteListing: (id) => api.delete(`/marketplace/${id}`),
  viewListing: (id) => api.post(`/marketplace/${id}/view`),
};
