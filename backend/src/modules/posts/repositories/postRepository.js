'use strict';

const { pool } = require('../../../config/database');

const POST_SELECT = `
  p.id, p.type, p.title, p.content, p.is_anonymous, p.status,
  p.views_count, p.comments_count, p.neighborhood_id, p.created_at, p.updated_at,
  p.user_id AS author_id,
  u.name AS author_name, u.avatar_url AS author_avatar,
  n.name AS neighborhood_name
`;

const create = async ({ userId, neighborhoodId, type, title, content, isAnonymous }) => {
  const [result] = await pool.execute(
    `INSERT INTO posts (user_id, neighborhood_id, type, title, content, is_anonymous)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [userId, neighborhoodId, type, title || null, content, isAnonymous ? 1 : 0]
  );
  return result.insertId;
};

const saveImages = async (postId, images) => {
  if (!images.length) return;
  const values = images.map((img, i) => [postId, img.url, img.publicId, img.thumbnailUrl, i]);
  await pool.query(
    'INSERT INTO post_images (post_id, url, public_id, thumbnail_url, display_order) VALUES ?',
    [values]
  );
};

const findById = async (id) => {
  const [rows] = await pool.execute(
    `SELECT ${POST_SELECT}
     FROM posts p
     JOIN users u ON p.user_id = u.id
     JOIN neighborhoods n ON p.neighborhood_id = n.id
     WHERE p.id = ? AND p.status != 'removed'`,
    [id]
  );
  return rows[0] || null;
};

const findImages = async (postId) => {
  const [rows] = await pool.execute(
    'SELECT id, url, thumbnail_url, display_order FROM post_images WHERE post_id = ? ORDER BY display_order',
    [postId]
  );
  return rows;
};

const findFeed = async ({ neighborhoodId, type, page, limit }) => {
  const conditions = ["p.neighborhood_id = ?", "p.status = 'active'"];
  const params = [neighborhoodId];

  if (type !== 'all') { conditions.push('p.type = ?'); params.push(type); }

  const where = conditions.join(' AND ');
  const offset = (page - 1) * limit;

  const [rows] = await pool.execute(
    `SELECT ${POST_SELECT}
     FROM posts p
     JOIN users u ON p.user_id = u.id
     JOIN neighborhoods n ON p.neighborhood_id = n.id
     WHERE ${where}
     ORDER BY p.created_at DESC
     LIMIT ${limit} OFFSET ${offset}`,
    params
  );

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total FROM posts p WHERE ${where}`,
    params
  );

  return { rows, total: Number(countRows[0].total) };
};

const findImagesByPostIds = async (postIds) => {
  if (!postIds.length) return [];
  const placeholders = postIds.map(() => '?').join(',');
  const [rows] = await pool.execute(
    `SELECT post_id, id, url, thumbnail_url, display_order
     FROM post_images WHERE post_id IN (${placeholders}) ORDER BY post_id, display_order`,
    postIds
  );
  return rows;
};

const remove = async (id, userId) => {
  const [result] = await pool.execute(
    "UPDATE posts SET status = 'removed' WHERE id = ? AND user_id = ?",
    [id, userId]
  );
  return result.affectedRows > 0;
};

const incrementViews = async (id) => {
  await pool.execute('UPDATE posts SET views_count = views_count + 1 WHERE id = ?', [id]);
};

const findOwner = async (id) => {
  const [rows] = await pool.execute('SELECT user_id FROM posts WHERE id = ?', [id]);
  return rows[0]?.user_id || null;
};

const verifyUserInNeighborhood = async (userId, neighborhoodId) => {
  const [rows] = await pool.execute(
    'SELECT 1 FROM user_neighborhoods WHERE user_id = ? AND neighborhood_id = ?',
    [userId, neighborhoodId]
  );
  return rows.length > 0;
};

module.exports = {
  create, saveImages, findById, findImages, findFeed,
  findImagesByPostIds, remove, incrementViews, findOwner, verifyUserInNeighborhood,
};
