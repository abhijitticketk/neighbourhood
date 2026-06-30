'use strict';

const { z } = require('zod');
const { validate } = require('../../auth/validators/authValidator');

const REPORT_STATUSES = ['pending', 'reviewed', 'resolved', 'dismissed'];

const reviewReportSchema = z.object({
  status: z.enum(REPORT_STATUSES, { errorMap: () => ({ message: `Status must be one of: ${REPORT_STATUSES.join(', ')}` }) }),
});

const updateUserSchema = z.object({
  isActive: z.boolean().optional(),
  role: z.enum(['user', 'moderator', 'admin']).optional(),
}).refine((d) => Object.keys(d).length > 0, { message: 'Provide at least one field to update' });

const reportsQuerySchema = z.object({
  status: z.enum([...REPORT_STATUSES, 'all']).default('all'),
  type: z.enum(['post', 'comment', 'listing', 'service', 'user', 'all']).default('all'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

const usersQuerySchema = z.object({
  q: z.string().max(100).optional(),
  role: z.enum(['user', 'moderator', 'admin', 'all']).default('all'),
  isActive: z.enum(['true', 'false', 'all']).default('all'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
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

module.exports = { reviewReportSchema, updateUserSchema, reportsQuerySchema, usersQuerySchema, validate, validateQuery };
