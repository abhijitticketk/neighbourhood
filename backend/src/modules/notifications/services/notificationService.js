'use strict';

const notificationRepo = require('../repositories/notificationRepository');
const { formatNotification } = require('../dto/notificationDto');
const AppError = require('../../../common/errors/AppError');
const { logger } = require('../../../common/utils/logger');

const admin = require('../../../config/firebase');

const sendFCMPush = async (fcmToken, { title, body, data }) => {
  if (!admin) return; // Firebase not configured

  try {
    const stringData = data
      ? Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)]))
      : {};

    await admin.messaging().send({
      token: fcmToken,
      notification: { title, body },
      data: stringData,
      android: { priority: 'high' },
      apns: { payload: { aps: { sound: 'default' } } },
    });
  } catch (err) {
    // Non-fatal — notification is already saved in DB
    logger.warn({ err: err.message }, 'FCM push failed');
  }
};

/**
 * Send a notification to a user. Saves to DB and pushes via FCM.
 * Called by other modules (comments, chat) — one-directional dependency.
 */
const send = async (userId, { type, title, body, data = null }) => {
  await notificationRepo.create({ userId, type, title, body, data });

  const tokenRecord = await notificationRepo.getDeviceToken(userId);
  if (tokenRecord) {
    await sendFCMPush(tokenRecord.fcm_token, { title, body, data });
  }
};

const getNotifications = async (userId, { page, limit }) => {
  const { rows, total } = await notificationRepo.findByUser(userId, { page, limit });
  return {
    items: rows.map(formatNotification),
    total,
    page,
    limit,
    hasMore: page * limit < total,
  };
};

const markRead = async (id, userId) => {
  const updated = await notificationRepo.markRead(id, userId);
  if (!updated) throw new AppError('Notification not found', 404);
};

const markAllRead = async (userId) => {
  await notificationRepo.markAllRead(userId);
};

const getUnreadCount = async (userId) => {
  const count = await notificationRepo.getUnreadCount(userId);
  return { unreadCount: count };
};

module.exports = { send, getNotifications, markRead, markAllRead, getUnreadCount };
