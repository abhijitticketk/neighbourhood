'use strict';

const commentService = require('../services/commentService');
const { success, created } = require('../../../common/utils/response');

const add = async (req, res, next) => {
  try {
    const data = await commentService.addComment(
      req.user.userId,
      Number(req.params.postId),
      req.body
    );
    created(res, 'Comment added', data);
  } catch (err) {
    next(err);
  }
};

const list = async (req, res, next) => {
  try {
    const data = await commentService.getPostComments(Number(req.params.postId), req.user.userId);
    success(res, 'Comments fetched', { items: data });
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await commentService.deleteComment(Number(req.params.id), req.user.userId, req.user.role);
    success(res, 'Comment deleted');
  } catch (err) {
    next(err);
  }
};

module.exports = { add, list, remove };
