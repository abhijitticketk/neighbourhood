'use strict';

const { pool } = require('../../../config/database');

const create = async ({ userId, type, title, body, data }) => {
  await pool.execute(
    'INSERT INTO notifications (user_id, type, title, body, data) VALUES (?, ?, ?, ?, ?)',
    [userId, type, title, body, data ? JSON.stringify(data) : null]
  );
};

const findByUser = async (userId, { page, limit }) => {
  const offset = (page - 1) * limit;
  const [rows] = await pool.execute(
    `SELECT id, type, title, body, data, is_read, created_at
     FROM notifications WHERE user_id = ?
     ORDER BY created_at DESC
     LIMIT ${limit} OFFSET ${offset}`,
    [userId]
  );
  const [countRows] = await pool.execute(
    'SELECT COUNT(*) AS total FROM notifications WHERE user_id = ?',
    [userId]
  );
  return { rows, total: Number(countRows[0].total) };
};

const markRead = async (id, userId) => {
  const [result] = await pool.execute(
    'UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?',
    [id, userId]
  );
  return result.affectedRows > 0;
};

const markAllRead = async (userId) => {
  await pool.execute(
    'UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0',
    [userId]
  );
};

const getUnreadCount = async (userId) => {
  const [rows] = await pool.execute(
    'SELECT COUNT(*) AS total FROM notifications WHERE user_id = ? AND is_read = 0',
    [userId]
  );
  return Number(rows[0].total);
};

const getDeviceToken = async (userId) => {
  const [rows] = await pool.execute(
    'SELECT fcm_token, device_type FROM device_tokens WHERE user_id = ? LIMIT 1',
    [userId]
  );
  return rows[0] || null;
};

module.exports = { create, findByUser, markRead, markAllRead, getUnreadCount, getDeviceToken };
