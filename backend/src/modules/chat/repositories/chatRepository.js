'use strict';

const { pool } = require('../../../config/database');

const findExistingConversation = async (user1Id, user2Id) => {
  const [rows] = await pool.execute(
    `SELECT cp1.conversation_id
     FROM conversation_participants cp1
     JOIN conversation_participants cp2 ON cp1.conversation_id = cp2.conversation_id
     WHERE cp1.user_id = ? AND cp2.user_id = ?
     LIMIT 1`,
    [user1Id, user2Id]
  );
  return rows[0]?.conversation_id || null;
};

const createConversation = async (user1Id, user2Id) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.execute('INSERT INTO conversations () VALUES ()');
    const conversationId = result.insertId;

    await conn.execute(
      'INSERT INTO conversation_participants (conversation_id, user_id) VALUES (?, ?), (?, ?)',
      [conversationId, user1Id, conversationId, user2Id]
    );

    await conn.commit();
    return conversationId;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

const isParticipant = async (userId, conversationId) => {
  const [rows] = await pool.execute(
    'SELECT 1 FROM conversation_participants WHERE user_id = ? AND conversation_id = ?',
    [userId, conversationId]
  );
  return rows.length > 0;
};

const findUserConversations = async (userId, { page, limit }) => {
  const offset = (page - 1) * limit;
  const [rows] = await pool.execute(
    `SELECT
       c.id AS conversation_id,
       c.last_message_at,
       cp.last_read_at,
       u.id AS other_user_id, u.name AS other_user_name, u.avatar_url AS other_user_avatar,
       lm.content AS last_message_content, lm.type AS last_message_type,
       lm.created_at AS last_message_sent_at, lm.sender_id AS last_message_sender_id,
       (
         SELECT COUNT(*) FROM messages um
         WHERE um.conversation_id = c.id
           AND um.is_deleted = 0
           AND um.sender_id != ?
           AND (cp.last_read_at IS NULL OR um.created_at > cp.last_read_at)
       ) AS unread_count
     FROM conversations c
     JOIN conversation_participants cp ON c.id = cp.conversation_id AND cp.user_id = ?
     JOIN conversation_participants cp2 ON c.id = cp2.conversation_id AND cp2.user_id != ?
     JOIN users u ON cp2.user_id = u.id
     LEFT JOIN messages lm ON lm.id = (
       SELECT MAX(id) FROM messages WHERE conversation_id = c.id AND is_deleted = 0
     )
     ORDER BY c.last_message_at DESC
     LIMIT ${limit} OFFSET ${offset}`,
    [userId, userId, userId]
  );
  return rows;
};

const findMessages = async (conversationId, { before, limit }) => {
  const params = [conversationId];
  let beforeClause = '';

  if (before) {
    beforeClause = 'AND m.id < ?';
    params.push(before);
  }

  const [rows] = await pool.execute(
    `SELECT m.id, m.content, m.type, m.image_url, m.is_deleted, m.created_at,
       m.sender_id, u.name AS sender_name, u.avatar_url AS sender_avatar
     FROM messages m
     JOIN users u ON m.sender_id = u.id
     WHERE m.conversation_id = ? ${beforeClause}
     ORDER BY m.id DESC
     LIMIT ${limit}`,
    params
  );

  // Return in chronological order (oldest first)
  return rows.reverse();
};

const createMessage = async ({ conversationId, senderId, content, type }) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.execute(
      'INSERT INTO messages (conversation_id, sender_id, content, type) VALUES (?, ?, ?, ?)',
      [conversationId, senderId, content, type]
    );

    await conn.execute(
      'UPDATE conversations SET last_message_at = CURRENT_TIMESTAMP WHERE id = ?',
      [conversationId]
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

const findMessageById = async (id) => {
  const [rows] = await pool.execute(
    `SELECT m.id, m.content, m.type, m.image_url, m.is_deleted, m.created_at,
       m.sender_id, u.name AS sender_name, u.avatar_url AS sender_avatar
     FROM messages m JOIN users u ON m.sender_id = u.id
     WHERE m.id = ?`,
    [id]
  );
  return rows[0] || null;
};

const markConversationRead = async (conversationId, userId) => {
  await pool.execute(
    'UPDATE conversation_participants SET last_read_at = CURRENT_TIMESTAMP WHERE conversation_id = ? AND user_id = ?',
    [conversationId, userId]
  );
};

const findOtherParticipant = async (conversationId, userId) => {
  const [rows] = await pool.execute(
    `SELECT cp.user_id, dt.fcm_token, dt.device_type, u.name
     FROM conversation_participants cp
     JOIN users u ON cp.user_id = u.id
     LEFT JOIN device_tokens dt ON cp.user_id = dt.user_id
     WHERE cp.conversation_id = ? AND cp.user_id != ?
     LIMIT 1`,
    [conversationId, userId]
  );
  return rows[0] || null;
};

module.exports = {
  findExistingConversation, createConversation, isParticipant,
  findUserConversations, findMessages, createMessage, findMessageById,
  markConversationRead, findOtherParticipant,
};
