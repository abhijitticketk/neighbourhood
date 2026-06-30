'use strict';

const chatRepo = require('../repositories/chatRepository');
const AppError = require('../../../common/errors/AppError');
const { formatConversation, formatMessage } = require('../dto/chatDto');
const notificationService = require('../../notifications/services/notificationService');

const getOrCreateConversation = async (userId, recipientId) => {
  if (userId === recipientId) throw new AppError('Cannot start a conversation with yourself', 400);

  let conversationId = await chatRepo.findExistingConversation(userId, recipientId);

  if (!conversationId) {
    conversationId = await chatRepo.createConversation(userId, recipientId);
  }

  return { conversationId };
};

const getConversations = async (userId, { page, limit }) => {
  const rows = await chatRepo.findUserConversations(userId, { page, limit });
  return { items: rows.map((c) => formatConversation(c, userId)) };
};

const getMessages = async (userId, conversationId, { before, limit }) => {
  const allowed = await chatRepo.isParticipant(userId, conversationId);
  if (!allowed) throw new AppError('Conversation not found', 404);

  const messages = await chatRepo.findMessages(conversationId, { before, limit });
  return {
    items: messages.map((m) => formatMessage(m, userId)),
    hasMore: messages.length === limit,
  };
};

const sendMessage = async (userId, conversationId, { content, type }) => {
  const allowed = await chatRepo.isParticipant(userId, conversationId);
  if (!allowed) throw new AppError('Conversation not found', 404);

  const messageId = await chatRepo.createMessage({ conversationId, senderId: userId, content, type });
  const message = await chatRepo.findMessageById(messageId);

  // Push notification to recipient asynchronously
  setImmediate(async () => {
    try {
      const recipient = await chatRepo.findOtherParticipant(conversationId, userId);
      if (recipient?.fcm_token) {
        await notificationService.send(recipient.user_id, {
          type: 'chat',
          title: message.sender_name || 'New message',
          body: type === 'text' ? content : '📷 Image',
          data: { conversationId: String(conversationId) },
        });
      }
    } catch { /* never break message send */ }
  });

  return formatMessage(message, userId);
};

const markRead = async (userId, conversationId) => {
  const allowed = await chatRepo.isParticipant(userId, conversationId);
  if (!allowed) throw new AppError('Conversation not found', 404);
  await chatRepo.markConversationRead(conversationId, userId);
};

module.exports = { getOrCreateConversation, getConversations, getMessages, sendMessage, markRead };
