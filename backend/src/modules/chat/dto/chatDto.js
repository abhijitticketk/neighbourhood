'use strict';

const formatConversation = (c, myUserId) => ({
  id: c.conversation_id,
  otherUser: {
    id: c.other_user_id,
    name: c.other_user_name || null,
    avatarUrl: c.other_user_avatar || null,
  },
  lastMessage: c.last_message_content
    ? {
        content: c.last_message_content,
        type: c.last_message_type,
        isFromMe: c.last_message_sender_id === myUserId,
        sentAt: c.last_message_sent_at,
      }
    : null,
  unreadCount: Number(c.unread_count) || 0,
  lastMessageAt: c.last_message_at,
});

const formatMessage = (m, myUserId) => ({
  id: m.id,
  content: m.is_deleted ? null : m.content,
  type: m.type,
  imageUrl: m.image_url || null,
  isDeleted: Boolean(Number(m.is_deleted)),
  sender: {
    id: m.sender_id,
    name: m.sender_name || null,
    avatarUrl: m.sender_avatar || null,
  },
  isFromMe: m.sender_id === myUserId,
  createdAt: m.created_at,
});

module.exports = { formatConversation, formatMessage };
