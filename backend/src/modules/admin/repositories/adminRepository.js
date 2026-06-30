'use strict';

const { pool } = require('../../../config/database');

// ── Reports ───────────────────────────────────────────────────────────────────

const findReports = async ({ status, type, page, limit }) => {
  const conditions = [];
  const params = [];

  if (status !== 'all') { conditions.push('r.status = ?'); params.push(status); }
  if (type !== 'all') { conditions.push('r.type = ?'); params.push(type); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const offset = (page - 1) * limit;

  const [rows] = await pool.execute(
    `SELECT r.id, r.type, r.target_id, r.reason, r.description, r.status, r.created_at,
       reporter.id AS reporter_id, reporter.name AS reporter_name, reporter.phone AS reporter_phone,
       reviewer.name AS reviewer_name, r.reviewed_at
     FROM reports r
     JOIN users reporter ON r.reporter_id = reporter.id
     LEFT JOIN users reviewer ON r.reviewed_by = reviewer.id
     ${where}
     ORDER BY
       CASE r.status WHEN 'pending' THEN 0 ELSE 1 END,
       r.created_at DESC
     LIMIT ${limit} OFFSET ${offset}`,
    params
  );

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total FROM reports r ${where}`,
    params
  );

  return { rows, total: Number(countRows[0].total) };
};

const reviewReport = async (id, reviewerId, status) => {
  const [result] = await pool.execute(
    `UPDATE reports SET status = ?, reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [status, reviewerId, id]
  );
  return result.affectedRows > 0;
};

// ── Users ─────────────────────────────────────────────────────────────────────

const findUsers = async ({ q, role, isActive, page, limit }) => {
  const conditions = [];
  const params = [];

  if (q) { conditions.push('(u.name LIKE ? OR u.phone LIKE ?)'); params.push(`%${q}%`, `%${q}%`); }
  if (role !== 'all') { conditions.push('u.role = ?'); params.push(role); }
  if (isActive !== 'all') { conditions.push('u.is_active = ?'); params.push(isActive === 'true' ? 1 : 0); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const offset = (page - 1) * limit;

  const [rows] = await pool.execute(
    `SELECT u.id, u.phone, u.name, u.role, u.is_active, u.is_verified, u.created_at,
       COUNT(DISTINCT un.neighborhood_id) AS neighborhood_count
     FROM users u
     LEFT JOIN user_neighborhoods un ON u.id = un.user_id
     ${where}
     GROUP BY u.id
     ORDER BY u.created_at DESC
     LIMIT ${limit} OFFSET ${offset}`,
    params
  );

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total FROM users u ${where}`,
    params
  );

  return { rows, total: Number(countRows[0].total) };
};

const updateUser = async (id, updates) => {
  const fields = [];
  const values = [];

  if (updates.isActive !== undefined) { fields.push('is_active = ?'); values.push(updates.isActive ? 1 : 0); }
  if (updates.role !== undefined) { fields.push('role = ?'); values.push(updates.role); }

  if (!fields.length) return false;
  values.push(id);

  const [result] = await pool.execute(
    `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
    values
  );
  return result.affectedRows > 0;
};

// ── Dashboard stats ───────────────────────────────────────────────────────────

const getStats = async () => {
  const [[users], [posts], [listings], [services], [reports]] = await Promise.all([
    pool.execute('SELECT COUNT(*) AS total, SUM(is_active = 0) AS deactivated FROM users'),
    pool.execute("SELECT COUNT(*) AS total, SUM(status = 'active') AS active FROM posts"),
    pool.execute("SELECT COUNT(*) AS total, SUM(status = 'active') AS active FROM marketplace_listings"),
    pool.execute("SELECT COUNT(*) AS total, SUM(status = 'active') AS active FROM service_listings"),
    pool.execute("SELECT COUNT(*) AS total, SUM(status = 'pending') AS pending FROM reports"),
  ]);

  return {
    users: { total: Number(users[0].total), deactivated: Number(users[0].deactivated) },
    posts: { total: Number(posts[0].total), active: Number(posts[0].active) },
    marketplace: { total: Number(listings[0].total), active: Number(listings[0].active) },
    services: { total: Number(services[0].total), active: Number(services[0].active) },
    reports: { total: Number(reports[0].total), pending: Number(reports[0].pending) },
  };
};

module.exports = { findReports, reviewReport, findUsers, updateUser, getStats };
