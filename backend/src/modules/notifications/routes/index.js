'use strict';

const router = require('express').Router();
const notificationController = require('../controllers/notificationController');
const { listQuerySchema, validateQuery } = require('../validators/notificationValidator');
const authenticate = require('../../../common/middleware/authenticate');

router.use(authenticate);

router.get('/', validateQuery(listQuerySchema), notificationController.list);
router.get('/unread-count', notificationController.unreadCount);
router.patch('/read-all', notificationController.markAllRead);
router.patch('/:id/read', notificationController.markRead);

module.exports = router;
