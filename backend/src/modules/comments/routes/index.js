'use strict';

const router = require('express').Router({ mergeParams: true });
const commentController = require('../controllers/commentController');
const { createCommentSchema, validate } = require('../validators/commentValidator');
const authenticate = require('../../../common/middleware/authenticate');

router.use(authenticate);

// Mounted at both /posts/:postId/comments and /comments
router.post('/', validate(createCommentSchema), commentController.add);
router.get('/', commentController.list);
router.delete('/:id', commentController.remove);

module.exports = router;
