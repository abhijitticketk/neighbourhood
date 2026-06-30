'use strict';

const { pool } = require('../../../config/database');

const SERVICE_SELECT = `
  sl.id, sl.title, sl.description, sl.category, sl.price_type, sl.price,
  sl.availability, sl.is_verified, sl.status, sl.views_count,
  sl.neighborhood_id, sl.created_at, sl.updated_at,
  sl.user_id AS provider_id,
  u.name AS provider_name, u.avatar_url AS provider_avatar,
  n.name AS neighborhood_name
`;

const create = async ({ userId, neighborhoodId, title, description, category, priceType, price, availability }) => {
  const [result] = await pool.execute(
    `INSERT INTO service_listings
     (user_id, neighborhood_id, title, description, category, price_type, price, availability)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, neighborhoodId, title, description, category, priceType, price ?? null, availability || null]
  );
  return result.insertId;
};

const saveImages = async (serviceId, images) => {
  if (!images.length) return;
  const values = images.map((img, i) => [serviceId, img.url, img.publicId, img.thumbnailUrl, i]);
  await pool.query(
    'INSERT INTO service_images (service_id, url, public_id, thumbnail_url, display_order) VALUES ?',
    [values]
  );
};

const findById = async (id) => {
  const [rows] = await pool.execute(
    `SELECT ${SERVICE_SELECT}
     FROM service_listings sl
     JOIN users u ON sl.user_id = u.id
     JOIN neighborhoods n ON sl.neighborhood_id = n.id
     WHERE sl.id = ? AND sl.status != 'removed'`,
    [id]
  );
  return rows[0] || null;
};

const findImages = async (serviceId) => {
  const [rows] = await pool.execute(
    'SELECT id, url, thumbnail_url, display_order FROM service_images WHERE service_id = ? ORDER BY display_order',
    [serviceId]
  );
  return rows;
};

const findImagesByServiceIds = async (ids) => {
  if (!ids.length) return [];
  const placeholders = ids.map(() => '?').join(',');
  const [rows] = await pool.execute(
    `SELECT service_id, id, url, thumbnail_url, display_order
     FROM service_images WHERE service_id IN (${placeholders}) ORDER BY service_id, display_order`,
    ids
  );
  return rows;
};

const findAll = async ({ neighborhoodId, category, priceType, q, page, limit }) => {
  const conditions = ["sl.neighborhood_id = ?", "sl.status = 'active'"];
  const params = [neighborhoodId];

  if (category) { conditions.push('sl.category = ?'); params.push(category); }
  if (priceType) { conditions.push('sl.price_type = ?'); params.push(priceType); }
  if (q) { conditions.push('(sl.title LIKE ? OR sl.description LIKE ?)'); params.push(`%${q}%`, `%${q}%`); }

  const where = conditions.join(' AND ');
  const offset = (page - 1) * limit;

  const [rows] = await pool.execute(
    `SELECT ${SERVICE_SELECT}
     FROM service_listings sl
     JOIN users u ON sl.user_id = u.id
     JOIN neighborhoods n ON sl.neighborhood_id = n.id
     WHERE ${where}
     ORDER BY sl.is_verified DESC, sl.created_at DESC
     LIMIT ${limit} OFFSET ${offset}`,
    params
  );

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total FROM service_listings sl WHERE ${where}`,
    params
  );

  return { rows, total: Number(countRows[0].total) };
};

const update = async (id, userId, updates) => {
  const fields = [];
  const values = [];

  if (updates.title !== undefined) { fields.push('title = ?'); values.push(updates.title); }
  if (updates.description !== undefined) { fields.push('description = ?'); values.push(updates.description); }
  if (updates.category !== undefined) { fields.push('category = ?'); values.push(updates.category); }
  if (updates.priceType !== undefined) { fields.push('price_type = ?'); values.push(updates.priceType); }
  if (updates.price !== undefined) { fields.push('price = ?'); values.push(updates.price); }
  if (updates.availability !== undefined) { fields.push('availability = ?'); values.push(updates.availability); }
  if (updates.status !== undefined) { fields.push('status = ?'); values.push(updates.status); }

  if (!fields.length) return false;
  values.push(id, userId);

  const [result] = await pool.execute(
    `UPDATE service_listings SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`,
    values
  );
  return result.affectedRows > 0;
};

const remove = async (id, userId) => {
  const [result] = await pool.execute(
    "UPDATE service_listings SET status = 'removed' WHERE id = ? AND user_id = ?",
    [id, userId]
  );
  return result.affectedRows > 0;
};

const incrementViews = async (id) => {
  await pool.execute('UPDATE service_listings SET views_count = views_count + 1 WHERE id = ?', [id]);
};

const findOwner = async (id) => {
  const [rows] = await pool.execute(
    "SELECT user_id FROM service_listings WHERE id = ? AND status != 'removed'",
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
  create, saveImages, findById, findImages, findImagesByServiceIds,
  findAll, update, remove, incrementViews, findOwner, verifyUserInNeighborhood,
};
