'use strict';

const { pool } = require('../../../config/database');

const create = async ({ reporterId, type, targetId, reason, description }) => {
  const [result] = await pool.execute(
    `INSERT INTO reports (reporter_id, type, target_id, reason, description)
     VALUES (?, ?, ?, ?, ?)`,
    [reporterId, type, targetId, reason, description || null]
  );
  return result.insertId;
};

// Prevent duplicate reports from the same user on the same target
const findDuplicate = async (reporterId, type, targetId) => {
  const [rows] = await pool.execute(
    `SELECT id FROM reports
     WHERE reporter_id = ? AND type = ? AND target_id = ? AND status != 'dismissed'`,
    [reporterId, type, targetId]
  );
  return rows[0] || null;
};

module.exports = { create, findDuplicate };
