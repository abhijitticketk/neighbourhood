'use strict';

const { pool } = require('../../../config/database');

const NEIGHBORHOOD_COLUMNS = `
  n.id, n.name, n.city, n.state, n.country, n.pincode,
  n.latitude, n.longitude, n.description, n.created_at,
  COUNT(DISTINCT un.user_id) AS member_count,
  CASE WHEN un_me.user_id IS NOT NULL THEN 1 ELSE 0 END AS is_joined,
  COALESCE(un_me.is_primary, 0) AS is_primary
`;

const create = async (data) => {
  const [result] = await pool.execute(
    `INSERT INTO neighborhoods (name, city, state, country, pincode, latitude, longitude, description, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [data.name, data.city, data.state, data.country, data.pincode || null,
     data.latitude || null, data.longitude || null, data.description || null, data.createdBy]
  );
  return result.insertId;
};

const findById = async (id, userId) => {
  const [rows] = await pool.execute(
    `SELECT ${NEIGHBORHOOD_COLUMNS}
     FROM neighborhoods n
     LEFT JOIN user_neighborhoods un ON n.id = un.neighborhood_id
     LEFT JOIN user_neighborhoods un_me ON n.id = un_me.neighborhood_id AND un_me.user_id = ?
     WHERE n.id = ? AND n.is_active = 1
     GROUP BY n.id, un_me.user_id, un_me.is_primary`,
    [userId, id]
  );
  return rows[0] || null;
};

const findAll = async ({ pincode, city, state, q, page, limit, userId }) => {
  const conditions = ['n.is_active = 1'];
  const params = [userId];

  if (pincode) { conditions.push('n.pincode = ?'); params.push(pincode); }
  if (city) { conditions.push('n.city LIKE ?'); params.push(`%${city}%`); }
  if (state) { conditions.push('n.state = ?'); params.push(state); }
  if (q) { conditions.push('n.name LIKE ?'); params.push(`%${q}%`); }

  const where = conditions.join(' AND ');
  const offset = (page - 1) * limit;

  const [rows] = await pool.execute(
    `SELECT ${NEIGHBORHOOD_COLUMNS}
     FROM neighborhoods n
     LEFT JOIN user_neighborhoods un ON n.id = un.neighborhood_id
     LEFT JOIN user_neighborhoods un_me ON n.id = un_me.neighborhood_id AND un_me.user_id = ?
     WHERE ${where}
     GROUP BY n.id, un_me.user_id, un_me.is_primary
     ORDER BY member_count DESC, n.created_at DESC
     LIMIT ${limit} OFFSET ${offset}`,
    params
  );

  // Separate count query to avoid expensive GROUP BY on full scan
  const countParams = params.slice(1); // remove userId from count params
  const [countRows] = await pool.execute(
    `SELECT COUNT(DISTINCT n.id) AS total FROM neighborhoods n WHERE ${where}`,
    countParams
  );

  return { rows, total: Number(countRows[0].total) };
};

const findByUser = async (userId) => {
  const [rows] = await pool.execute(
    `SELECT ${NEIGHBORHOOD_COLUMNS}
     FROM user_neighborhoods un_me
     JOIN neighborhoods n ON un_me.neighborhood_id = n.id AND n.is_active = 1
     LEFT JOIN user_neighborhoods un ON n.id = un.neighborhood_id
     WHERE un_me.user_id = ?
     GROUP BY n.id, un_me.user_id, un_me.is_primary
     ORDER BY un_me.is_primary DESC, un_me.joined_at ASC`,
    [userId]
  );
  return rows;
};

const findMembership = async (userId, neighborhoodId) => {
  const [rows] = await pool.execute(
    'SELECT id, is_primary FROM user_neighborhoods WHERE user_id = ? AND neighborhood_id = ?',
    [userId, neighborhoodId]
  );
  return rows[0] || null;
};

const getMembershipCount = async (userId) => {
  const [rows] = await pool.execute(
    'SELECT COUNT(*) AS total FROM user_neighborhoods WHERE user_id = ?',
    [userId]
  );
  return Number(rows[0].total);
};

const joinNeighborhood = async (userId, neighborhoodId, isPrimary) => {
  await pool.execute(
    'INSERT INTO user_neighborhoods (user_id, neighborhood_id, is_primary) VALUES (?, ?, ?)',
    [userId, neighborhoodId, isPrimary ? 1 : 0]
  );
};

const leaveNeighborhood = async (userId, neighborhoodId) => {
  await pool.execute(
    'DELETE FROM user_neighborhoods WHERE user_id = ? AND neighborhood_id = ?',
    [userId, neighborhoodId]
  );
};

// After leaving the primary neighborhood, promote the oldest remaining one
const promoteOldestToPrimary = async (userId) => {
  await pool.execute(
    `UPDATE user_neighborhoods
     SET is_primary = 1
     WHERE user_id = ?
     ORDER BY joined_at ASC
     LIMIT 1`,
    [userId]
  );
};

module.exports = {
  create,
  findById,
  findAll,
  findByUser,
  findMembership,
  getMembershipCount,
  joinNeighborhood,
  leaveNeighborhood,
  promoteOldestToPrimary,
};
