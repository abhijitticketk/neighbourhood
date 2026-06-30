'use strict';

const { z } = require('zod');
const { validate } = require('../../auth/validators/authValidator');

const startConversationSchema = z.object({
  recipientId: z.coerce.number().int().positive('Recipient ID is required'),
});

const sendMessageSchema = z.object({
  content: z.string().min(1, 'Message cannot be empty').max(2000).trim(),
  type: z.enum(['text']).default('text'), // image type handled via separate upload endpoint
});

const messagesQuerySchema = z.object({
  before: z.coerce.number().int().positive().optional(), // cursor: load messages before this ID
  limit: z.coerce.number().int().min(1).max(50).default(30),
});

const validateQuery = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.query);
  if (!result.success) {
    return res.status(422).json({
      success: false,
      message: 'Invalid query parameters',
      errors: result.error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
    });
  }
  req.query = result.data;
  next();
};

module.exports = { startConversationSchema, sendMessageSchema, messagesQuerySchema, validate, validateQuery };
