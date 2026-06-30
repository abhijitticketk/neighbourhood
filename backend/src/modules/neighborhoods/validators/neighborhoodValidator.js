'use strict';

const { z } = require('zod');
const { validate } = require('../../auth/validators/authValidator');

const createNeighborhoodSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(200).trim(),
  city: z.string().min(2).max(100).trim(),
  state: z.string().min(2).max(100).trim(),
  country: z.string().max(100).default('India'),
  pincode: z.string().regex(/^\d{6}$/, 'Pincode must be exactly 6 digits').optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  description: z.string().max(500).trim().optional(),
});

const listNeighborhoodsSchema = z.object({
  pincode: z.string().regex(/^\d{6}$/).optional(),
  city: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  q: z.string().max(100).optional(),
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

module.exports = { createNeighborhoodSchema, listNeighborhoodsSchema, validate, validateQuery };
