'use strict';

const { z } = require('zod');

const verifySchema = z.object({
  idToken: z.string().min(1, 'Firebase ID token is required'),
  deviceType: z.enum(['android', 'ios', 'web']).default('android'),
  fcmToken: z.string().min(1).optional(),
});

const refreshSchema = z.object({
  refreshToken: z.string().uuid('Invalid refresh token format'),
});

const deviceTokenSchema = z.object({
  fcmToken: z.string().min(1, 'FCM token is required'),
  deviceType: z.enum(['android', 'ios']),
});

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: result.error.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
  }
  req.body = result.data;
  next();
};

module.exports = { verifySchema, refreshSchema, deviceTokenSchema, validate };
