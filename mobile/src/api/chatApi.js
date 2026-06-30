import api from './axios';

export const chatApi = {
  getConversations: () => api.get('/chat/conversations'),
  createConversation: (recipientId) => api.post('/chat/conversations', { recipientId }),
  getMessages: (id, params) => api.get(`/chat/conversations/${id}/messages`, { params }),
  sendMessage: (id, content) => api.post(`/chat/conversations/${id}/messages`, { content, type: 'text' }),
  markRead: (id) => api.post(`/chat/conversations/${id}/read`),
};
