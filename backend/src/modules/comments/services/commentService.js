'use strict';

const commentRepo = require('../repositories/commentRepository');
const AppError = require('../../../common/errors/AppError');
const { formatComment } = require('../dto/commentDto');
const notificationService = require('../../notifications/services/notificationService');

const addComment = async (userId, postId, { content, parentId, isAnonymous }) => {
  const postOwnerId = await commentRepo.findPostOwner(postId);
  if (!postOwnerId) throw new AppError('Post not found', 404);

  if (parentId) {
    const parent = await commentRepo.findById(parentId);
    if (!parent || parent.post_id !== postId) throw new AppError('Parent comment not found', 404);
    if (parent.parent_id) throw new AppError('Cannot reply to a reply', 400);
  }

  const commentId = await commentRepo.create({ postId, userId, parentId, content, isAnonymous });
  const comment = await commentRepo.findById(commentId);

  // Notify asynchronously — do not block the response
  setImmediate(async () => {
    try {
      if (parentId) {
        const parent = await commentRepo.findById(parentId);
        if (parent && parent.author_id !== userId) {
          await notificationService.send(parent.author_id, {
            type: 'reply',
            title: 'New reply on your comment',
            body: isAnonymous ? 'Someone replied to your comment' : `${comment.author_name} replied to your comment`,
            data: { postId: String(postId), commentId: String(commentId) },
          });
        }
      } else if (postOwnerId !== userId) {
        await notificationService.send(postOwnerId, {
          type: 'comment',
          title: 'New comment on your post',
          body: isAnonymous ? 'Someone commented on your post' : `${comment.author_name} commented on your post`,
          data: { postId: String(postId), commentId: String(commentId) },
        });
      }
    } catch { /* notification failure must never break comment creation */ }
  });

  return formatComment({ ...comment, replies: [] }, userId);
};

const getPostComments = async (postId, userId) => {
  const postOwnerId = await commentRepo.findPostOwner(postId);
  if (!postOwnerId) throw new AppError('Post not found', 404);

  const rows = await commentRepo.findByPost(postId);

  // Build tree structure in memory (1 level deep)
  const topLevel = [];
  const replyMap = {};

  for (const row of rows) {
    if (!row.parent_id) {
      topLevel.push({ ...row, replies: [] });
    } else {
      if (!replyMap[row.parent_id]) replyMap[row.parent_id] = [];
      replyMap[row.parent_id].push(row);
    }
  }

  return topLevel.map((c) => {
    const replies = (replyMap[c.id] || []).map((r) => formatComment(r, userId));
    return formatComment({ ...c, replies }, userId);
  });
};

const deleteComment = async (id, userId, userRole) => {
  const ownerId = await commentRepo.findOwner(id);
  if (!ownerId) throw new AppError('Comment not found', 404);

  const targetId = ['admin', 'moderator'].includes(userRole) ? ownerId : userId;
  if (ownerId !== userId && !['admin', 'moderator'].includes(userRole)) {
    throw new AppError('You can only delete your own comments', 403);
  }

  const deleted = await commentRepo.remove(id, targetId);
  if (!deleted) throw new AppError('Comment not found or already deleted', 404);
};

module.exports = { addComment, getPostComments, deleteComment };
