'use strict';

const { pool } = require('../../../config/database');

const COMMENT_SELECT = `
  c.id, c.post_id, c.parent_id, c.content, c.is_anonymous, c.status, c.created_at, c.updated_at,
  c.user_id AS author_id,
  u.name AS author_name, u.avatar_url AS author_avatar
`;

const create = async ({ postId, userId, parentId, content, isAnonymous }) => {
  const conn = await require('../../../config/database').pool.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.execute(
      `INSERT INTO comments (post_id, user_id, parent_id, content, is_anonymous)
       VALUES (?, ?, ?, ?, ?)`,
      [postId, userId, parentId || null, content, isAnonymous ? 1 : 0]
    );

    // Keep comments_count in sync without a separate query
    await conn.execute(
      'UPDATE posts SET comments_count = comments_count + 1 WHERE id = ?',
      [postId]
    );

    await conn.commit();
    return result.insertId;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

const findById = async (id) => {
  const [rows] = await pool.execute(
    `SELECT ${COMMENT_SELECT}
     FROM comments c JOIN users u ON c.user_id = u.id
     WHERE c.id = ? AND c.status = 'active'`,
    [id]
  );
  return rows[0] || null;
};

// Returns top-level comments with their replies nested (1 level deep)
const findByPost = async (postId) => {
  const [rows] = await pool.execute(
    `SELECT ${COMMENT_SELECT}
     FROM comments c JOIN users u ON c.user_id = u.id
     WHERE c.post_id = ? AND c.status = 'active'
     ORDER BY c.created_at ASC`,
    [postId]
  );
  return rows;
};

const findPostOwner = async (postId) => {
  const [rows] = await pool.execute(
    "SELECT user_id FROM posts WHERE id = ? AND status != 'removed'",
    [postId]
  );
  return rows[0]?.user_id || null;
};

const remove = async (id, userId) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.execute(
      'SELECT post_id, parent_id FROM comments WHERE id = ? AND user_id = ? AND status = ?',
      [id, userId, 'active']
    );
    if (!rows[0]) { await conn.rollback(); return false; }

    await conn.execute("UPDATE comments SET status = 'removed' WHERE id = ?", [id]);
    await conn.execute(
      'UPDATE posts SET comments_count = GREATEST(comments_count - 1, 0) WHERE id = ?',
      [rows[0].post_id]
    );

    await conn.commit();
    return true;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

const findOwner = async (id) => {
  const [rows] = await pool.execute('SELECT user_id FROM comments WHERE id = ?', [id]);
  return rows[0]?.user_id || null;
};

module.exports = { create, findById, findByPost, findPostOwner, remove, findOwner };
