'use strict';

const router = require('express').Router();
const postController = require('../controllers/postController');
const { createPostSchema, feedQuerySchema, validate, validateQuery } = require('../validators/postValidator');
const authenticate = require('../../../common/middleware/authenticate');
const { uploadMultiple } = require('../../../common/middleware/upload');

router.use(authenticate);

router.post('/', validate(createPostSchema), postController.create);
router.get('/', validateQuery(feedQuerySchema), postController.getFeed);
router.get('/:id', postController.getById);
router.delete('/:id', postController.remove);
router.post('/:id/view', postController.recordView);
router.post('/:id/images', uploadMultiple.array('images', 5), postController.uploadImages);

module.exports = router;
