'use strict';

const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const authController = require('../controllers/authController');
const { verifySchema, refreshSchema, deviceTokenSchema, validate } = require('../validators/authValidator');
const authenticate = require('../../../common/middleware/authenticate');

// Strict rate limit on auth endpoints to prevent abuse
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many auth attempts, try again later.', errors: [] },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/verify', authLimiter, validate(verifySchema), authController.verify);
router.post('/refresh', authLimiter, validate(refreshSchema), authController.refresh);
router.post('/logout', validate(refreshSchema), authController.logout);
router.post('/device-token', authenticate, validate(deviceTokenSchema), authController.registerDeviceToken);

module.exports = router;
