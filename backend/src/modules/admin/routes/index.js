'use strict';

const router = require('express').Router();
const adminController = require('../controllers/adminController');
const { reviewReportSchema, updateUserSchema, reportsQuerySchema, usersQuerySchema, validate, validateQuery } = require('../validators/adminValidator');
const authenticate = require('../../../common/middleware/authenticate');
const authorize = require('../../../common/middleware/authorize');

// All admin routes require authentication + admin/moderator role
router.use(authenticate);
router.use(authorize('admin', 'moderator'));

router.get('/stats', authorize('admin'), adminController.getStats);

router.get('/reports', validateQuery(reportsQuerySchema), adminController.getReports);
router.patch('/reports/:id', validate(reviewReportSchema), adminController.reviewReport);

router.get('/users', validateQuery(usersQuerySchema), adminController.getUsers);
router.patch('/users/:id', authorize('admin'), validate(updateUserSchema), adminController.updateUser);

module.exports = router;
