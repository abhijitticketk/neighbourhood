'use strict';

const { pool } = require('../../../config/database');

const LISTING_SELECT = `
  ml.id, ml.title, ml.description, ml.price, ml.is_free, ml.is_negotiable,
  ml.\`condition\`, ml.category, ml.status, ml.views_count,
  ml.neighborhood_id, ml.created_at, ml.updated_at,
  ml.user_id AS seller_id,
  u.name AS seller_name, u.avatar_url AS seller_avatar,
  n.name AS neighborhood_name
`;

const create = async ({ userId, neighborhoodId, title, description, price, isFree, isNegotiable, condition, category }) => {
  const [result] = await pool.execute(
    `INSERT INTO marketplace_listings
     (user_id, neighborhood_id, title, description, price, is_free, is_negotiable, \`condition\`, category)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, neighborhoodId, title, description, price ?? null, isFree ? 1 : 0, isNegotiable ? 1 : 0, condition, category]
  );
  return result.insertId;
};

const saveImages = async (listingId, images) => {
  if (!images.length) return;
  const values = images.map((img, i) => [listingId, img.url, img.publicId, img.thumbnailUrl, i]);
  await pool.query(
    'INSERT INTO marketplace_images (listing_id, url, public_id, thumbnail_url, display_order) VALUES ?',
    [values]
  );
};

const findById = async (id) => {
  const [rows] = await pool.execute(
    `SELECT ${LISTING_SELECT}
     FROM marketplace_listings ml
     JOIN users u ON ml.user_id = u.id
     JOIN neighborhoods n ON ml.neighborhood_id = n.id
     WHERE ml.id = ? AND ml.status != 'removed'`,
    [id]
  );
  return rows[0] || null;
};

const findImages = async (listingId) => {
  const [rows] = await pool.execute(
    'SELECT id, url, thumbnail_url, display_order FROM marketplace_images WHERE listing_id = ? ORDER BY display_order',
    [listingId]
  );
  return rows;
};

const findImagesByListingIds = async (ids) => {
  if (!ids.length) return [];
  const placeholders = ids.map(() => '?').join(',');
  const [rows] = await pool.execute(
    `SELECT listing_id, id, url, thumbnail_url, display_order
     FROM marketplace_images WHERE listing_id IN (${placeholders}) ORDER BY listing_id, display_order`,
    ids
  );
  return rows;
};

const findAll = async ({ neighborhoodId, category, condition, minPrice, maxPrice, q, page, limit }) => {
  const conditions = ["ml.neighborhood_id = ?", "ml.status = 'active'"];
  const params = [neighborhoodId];

  if (category) { conditions.push('ml.category = ?'); params.push(category); }
  if (condition) { conditions.push('ml.`condition` = ?'); params.push(condition); }
  if (minPrice !== undefined) { conditions.push('(ml.price >= ? OR ml.is_free = 1)'); params.push(minPrice); }
  if (maxPrice !== undefined) { conditions.push('(ml.price <= ? OR ml.is_free = 1)'); params.push(maxPrice); }
  if (q) { conditions.push('(ml.title LIKE ? OR ml.description LIKE ?)'); params.push(`%${q}%`, `%${q}%`); }

  const where = conditions.join(' AND ');
  const offset = (page - 1) * limit;

  const [rows] = await pool.execute(
    `SELECT ${LISTING_SELECT}
     FROM marketplace_listings ml
     JOIN users u ON ml.user_id = u.id
     JOIN neighborhoods n ON ml.neighborhood_id = n.id
     WHERE ${where}
     ORDER BY ml.created_at DESC
     LIMIT ${limit} OFFSET ${offset}`,
    params
  );

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total FROM marketplace_listings ml WHERE ${where}`,
    params
  );

  return { rows, total: Number(countRows[0].total) };
};

const update = async (id, userId, updates) => {
  const fields = [];
  const values = [];

  if (updates.title !== undefined) { fields.push('title = ?'); values.push(updates.title); }
  if (updates.description !== undefined) { fields.push('description = ?'); values.push(updates.description); }
  if (updates.price !== undefined) { fields.push('price = ?'); values.push(updates.price); }
  if (updates.isFree !== undefined) { fields.push('is_free = ?'); values.push(updates.isFree ? 1 : 0); }
  if (updates.isNegotiable !== undefined) { fields.push('is_negotiable = ?'); values.push(updates.isNegotiable ? 1 : 0); }
  if (updates.condition !== undefined) { fields.push('`condition` = ?'); values.push(updates.condition); }
  if (updates.category !== undefined) { fields.push('category = ?'); values.push(updates.category); }
  if (updates.status !== undefined) { fields.push('status = ?'); values.push(updates.status); }

  if (!fields.length) return null;
  values.push(id, userId);

  const [result] = await pool.execute(
    `UPDATE marketplace_listings SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`,
    values
  );
  return result.affectedRows > 0;
};

const remove = async (id, userId) => {
  const [result] = await pool.execute(
    "UPDATE marketplace_listings SET status = 'removed' WHERE id = ? AND user_id = ?",
    [id, userId]
  );
  return result.affectedRows > 0;
};

const incrementViews = async (id) => {
  await pool.execute('UPDATE marketplace_listings SET views_count = views_count + 1 WHERE id = ?', [id]);
};

const findOwner = async (id) => {
  const [rows] = await pool.execute(
    "SELECT user_id FROM marketplace_listings WHERE id = ? AND status != 'removed'",
    [id]
  );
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
  create, saveImages, findById, findImages, findImagesByListingIds,
  findAll, update, remove, incrementViews, findOwner, verifyUserInNeighborhood,
};
