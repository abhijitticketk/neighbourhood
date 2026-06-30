'use strict';

const notificationService = require('../services/notificationService');
const { success } = require('../../../common/utils/response');

const list = async (req, res, next) => {
  try {
    const data = await notificationService.getNotifications(req.user.userId, req.query);
    success(res, 'Notifications fetched', data);
  } catch (err) {
    next(err);
  }
};

const markRead = async (req, res, next) => {
  try {
    await notificationService.markRead(Number(req.params.id), req.user.userId);
    success(res, 'Notification marked as read');
  } catch (err) {
    next(err);
  }
};

const markAllRead = async (req, res, next) => {
  try {
    await notificationService.markAllRead(req.user.userId);
    success(res, 'All notifications marked as read');
  } catch (err) {
    next(err);
  }
};

const unreadCount = async (req, res, next) => {
  try {
    const data = await notificationService.getUnreadCount(req.user.userId);
    success(res, 'Unread count fetched', data);
  } catch (err) {
    next(err);
  }
};

module.exports = { list, markRead, markAllRead, unreadCount };
