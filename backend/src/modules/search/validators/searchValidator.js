'use strict';

const { z } = require('zod');

const SEARCH_TYPES = ['all', 'posts', 'marketplace', 'services', 'users'];

const searchQuerySchema = z.object({
  q: z.string().min(2, 'Search query must be at least 2 characters').max(100).trim(),
  neighborhoodId: z.coerce.number().int().positive('Neighborhood ID is required'),
  type: z.enum(SEARCH_TYPES).default('all'),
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

module.exports = { searchQuerySchema, validateQuery };
