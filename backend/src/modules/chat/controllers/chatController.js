'use strict';

const chatService = require('../services/chatService');
const { success, created } = require('../../../common/utils/response');

const startConversation = async (req, res, next) => {
  try {
    const data = await chatService.getOrCreateConversation(req.user.userId, req.body.recipientId);
    success(res, 'Conversation ready', data);
  } catch (err) {
    next(err);
  }
};

const listConversations = async (req, res, next) => {
  try {
    const data = await chatService.getConversations(req.user.userId, req.query);
    success(res, 'Conversations fetched', data);
  } catch (err) {
    next(err);
  }
};

const getMessages = async (req, res, next) => {
  try {
    const data = await chatService.getMessages(
      req.user.userId,
      Number(req.params.id),
      req.query
    );
    success(res, 'Messages fetched', data);
  } catch (err) {
    next(err);
  }
};

const sendMessage = async (req, res, next) => {
  try {
    const data = await chatService.sendMessage(
      req.user.userId,
      Number(req.params.id),
      req.body
    );
    created(res, 'Message sent', data);
  } catch (err) {
    next(err);
  }
};

const markRead = async (req, res, next) => {
  try {
    await chatService.markRead(req.user.userId, Number(req.params.id));
    success(res, 'Conversation marked as read');
  } catch (err) {
    next(err);
  }
};

module.exports = { startConversation, listConversations, getMessages, sendMessage, markRead };
