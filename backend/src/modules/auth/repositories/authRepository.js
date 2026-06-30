'use strict';

const crypto = require('crypto');
const { pool } = require('../../../config/database');

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const findUserByPhone = async (phone) => {
  const [rows] = await pool.execute(
    `SELECT id, phone, name, bio, avatar_url, role, is_active, is_verified, created_at
     FROM users WHERE phone = ?`,
    [phone]
  );
  return rows[0] || null;
};

const createUser = async (phone) => {
  const [result] = await pool.execute(
    'INSERT INTO users (phone) VALUES (?)',
    [phone]
  );
  const [rows] = await pool.execute(
    `SELECT id, phone, name, bio, avatar_url, role, is_active, is_verified, created_at
     FROM users WHERE id = ?`,
    [result.insertId]
  );
  return rows[0];
};

const saveRefreshToken = async (userId, rawToken, deviceType, expiresAt) => {
  await pool.execute(
    `INSERT INTO refresh_tokens (user_id, token_hash, device_type, expires_at)
     VALUES (?, ?, ?, ?)`,
    [userId, hashToken(rawToken), deviceType, expiresAt]
  );
};

const findRefreshToken = async (rawToken) => {
  const [rows] = await pool.execute(
    `SELECT rt.user_id, rt.expires_at, u.role, u.phone, u.is_active
     FROM refresh_tokens rt
     JOIN users u ON rt.user_id = u.id
     WHERE rt.token_hash = ? AND rt.expires_at > NOW()`,
    [hashToken(rawToken)]
  );
  return rows[0] || null;
};

const deleteRefreshToken = async (rawToken) => {
  await pool.execute(
    'DELETE FROM refresh_tokens WHERE token_hash = ?',
    [hashToken(rawToken)]
  );
};

const deleteAllUserRefreshTokens = async (userId) => {
  await pool.execute('DELETE FROM refresh_tokens WHERE user_id = ?', [userId]);
};

const upsertDeviceToken = async (userId, fcmToken, deviceType) => {
  await pool.execute(
    `INSERT INTO device_tokens (user_id, fcm_token, device_type) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE fcm_token = VALUES(fcm_token), updated_at = CURRENT_TIMESTAMP`,
    [userId, fcmToken, deviceType]
  );
};

module.exports = {
  findUserByPhone,
  createUser,
  saveRefreshToken,
  findRefreshToken,
  deleteRefreshToken,
  deleteAllUserRefreshTokens,
  upsertDeviceToken,
};
