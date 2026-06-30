'use strict';

const formatNotification = (n) => ({
  id: n.id,
  type: n.type,
  title: n.title,
  body: n.body,
  data: n.data ? (typeof n.data === 'string' ? JSON.parse(n.data) : n.data) : null,
  isRead: Boolean(Number(n.is_read)),
  createdAt: n.created_at,
});

module.exports = { formatNotification };
