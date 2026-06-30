import api from './axios';

export const feedApi = {
  getPosts: (params) => api.get('/posts', { params }),
  getPost: (id) => api.get(`/posts/${id}`),
  createPost: (data) => api.post('/posts', data),
  addImages: (id, formData) =>
    api.post(`/posts/${id}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  deletePost: (id) => api.delete(`/posts/${id}`),
  viewPost: (id) => api.post(`/posts/${id}/view`),

  getComments: (postId) => api.get(`/posts/${postId}/comments`),
  createComment: (postId, data) => api.post(`/posts/${postId}/comments`, data),
  deleteComment: (id) => api.delete(`/comments/${id}`),
};
