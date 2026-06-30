'use strict';

const { z } = require('zod');
const { validate } = require('../../auth/validators/authValidator');

const POST_TYPES = ['question', 'announcement', 'lost_found', 'issue', 'event', 'general'];

const createPostSchema = z.object({
  neighborhoodId: z.coerce.number().int().positive('Neighborhood ID is required'),
  type: z.enum(POST_TYPES, { errorMap: () => ({ message: `Type must be one of: ${POST_TYPES.join(', ')}` }) }),
  title: z.string().min(3).max(300).trim().optional(),
  content: z.string().min(1, 'Content is required').max(5000).trim(),
  isAnonymous: z.boolean().default(false),
});

const feedQuerySchema = z.object({
  neighborhoodId: z.coerce.number().int().positive('Neighborhood ID is required'),
  type: z.enum([...POST_TYPES, 'all']).default('all'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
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

module.exports = { createPostSchema, feedQuerySchema, validate, validateQuery };
