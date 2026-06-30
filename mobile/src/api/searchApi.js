import api from './axios';

export const searchApi = {
  search: (params) => api.get('/search', { params }),
};
