'use strict';

const { pool } = require('../../../config/database');

const PROFILE_COLUMNS = 'id, phone, name, bio, avatar_url, avatar_public_id, role, is_active, is_verified, created_at, updated_at';
const PUBLIC_COLUMNS = 'id, name, bio, avatar_url, role, is_verified, created_at';

const findById = async (id) => {
  const [rows] = await pool.execute(
    `SELECT ${PROFILE_COLUMNS} FROM users WHERE id = ? AND is_active = 1`,
    [id]
  );
  return rows[0] || null;
};

const findPublicById = async (id) => {
  const [rows] = await pool.execute(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = ? AND is_active = 1`,
    [id]
  );
  return rows[0] || null;
};

const updateProfile = async (id, updates) => {
  const fields = [];
  const values = [];

  if (updates.name !== undefined) { fields.push('name = ?'); values.push(updates.name); }
  if (updates.bio !== undefined) { fields.push('bio = ?'); values.push(updates.bio); }

  if (fields.length === 0) return null;

  values.push(id);
  await pool.execute(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);
  return findById(id);
};

const updateAvatar = async (id, avatarUrl, avatarPublicId) => {
  await pool.execute(
    'UPDATE users SET avatar_url = ?, avatar_public_id = ? WHERE id = ?',
    [avatarUrl, avatarPublicId, id]
  );
};

const removeAvatar = async (id) => {
  await pool.execute(
    'UPDATE users SET avatar_url = NULL, avatar_public_id = NULL WHERE id = ?',
    [id]
  );
};

const getAvatarPublicId = async (id) => {
  const [rows] = await pool.execute(
    'SELECT avatar_public_id FROM users WHERE id = ?',
    [id]
  );
  return rows[0]?.avatar_public_id || null;
};

module.exports = { findById, findPublicById, updateProfile, updateAvatar, removeAvatar, getAvatarPublicId };
