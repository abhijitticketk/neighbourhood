'use strict';

const { pool } = require('../../../config/database');

const RESULT_LIMIT = 10;
const like = (q) => `%${q}%`;

const searchPosts = async (q, neighborhoodId) => {
  const [rows] = await pool.execute(
    `SELECT p.id, 'post' AS result_type, p.type AS sub_type,
       p.title, LEFT(p.content, 150) AS excerpt, p.created_at,
       u.id AS author_id, u.name AS author_name, u.avatar_url AS author_avatar
     FROM posts p
     JOIN users u ON p.user_id = u.id
     WHERE p.neighborhood_id = ?
       AND p.status = 'active'
       AND p.is_anonymous = 0
       AND (p.title LIKE ? OR p.content LIKE ?)
     ORDER BY p.created_at DESC
     LIMIT ${RESULT_LIMIT}`,
    [neighborhoodId, like(q), like(q)]
  );
  return rows;
};

const searchMarketplace = async (q, neighborhoodId) => {
  const [rows] = await pool.execute(
    `SELECT ml.id, 'marketplace' AS result_type, ml.category AS sub_type,
       ml.title, LEFT(ml.description, 150) AS excerpt,
       ml.price, ml.is_free, ml.\`condition\`, ml.created_at,
       u.id AS seller_id, u.name AS seller_name
     FROM marketplace_listings ml
     JOIN users u ON ml.user_id = u.id
     WHERE ml.neighborhood_id = ?
       AND ml.status = 'active'
       AND (ml.title LIKE ? OR ml.description LIKE ?)
     ORDER BY ml.created_at DESC
     LIMIT ${RESULT_LIMIT}`,
    [neighborhoodId, like(q), like(q)]
  );
  return rows;
};

const searchServices = async (q, neighborhoodId) => {
  const [rows] = await pool.execute(
    `SELECT sl.id, 'service' AS result_type, sl.category AS sub_type,
       sl.title, LEFT(sl.description, 150) AS excerpt,
       sl.price_type, sl.price, sl.is_verified, sl.created_at,
       u.id AS provider_id, u.name AS provider_name, u.avatar_url AS provider_avatar
     FROM service_listings sl
     JOIN users u ON sl.user_id = u.id
     WHERE sl.neighborhood_id = ?
       AND sl.status = 'active'
       AND (sl.title LIKE ? OR sl.description LIKE ?)
     ORDER BY sl.is_verified DESC, sl.created_at DESC
     LIMIT ${RESULT_LIMIT}`,
    [neighborhoodId, like(q), like(q)]
  );
  return rows;
};

const searchUsers = async (q) => {
  const [rows] = await pool.execute(
    `SELECT id, 'user' AS result_type, NULL AS sub_type,
       name AS title, bio AS excerpt, avatar_url, created_at
     FROM users
     WHERE name LIKE ? AND is_active = 1
     LIMIT ${RESULT_LIMIT}`,
    [like(q)]
  );
  return rows;
};

module.exports = { searchPosts, searchMarketplace, searchServices, searchUsers };
