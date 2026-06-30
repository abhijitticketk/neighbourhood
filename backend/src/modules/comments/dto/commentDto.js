'use strict';

const formatComment = (c, requesterId) => ({
  id: c.id,
  postId: c.post_id,
  parentId: c.parent_id || null,
  content: c.content,
  isAnonymous: Boolean(Number(c.is_anonymous)),
  author: c.is_anonymous
    ? null
    : {
        id: c.author_id,
        name: c.author_name || null,
        avatarUrl: c.author_avatar || null,
      },
  replies: c.replies || [],
  isOwner: requesterId ? c.author_id === requesterId : false,
  createdAt: c.created_at,
  updatedAt: c.updated_at,
});

module.exports = { formatComment };
