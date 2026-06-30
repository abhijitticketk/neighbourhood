'use strict';

const { z } = require('zod');
const { validate } = require('../../auth/validators/authValidator');

const PRICE_TYPES = ['fixed', 'hourly', 'negotiable', 'free'];

const createServiceSchema = z.object({
  neighborhoodId: z.coerce.number().int().positive('Neighborhood ID is required'),
  title: z.string().min(3, 'Title must be at least 3 characters').max(300).trim(),
  description: z.string().min(10, 'Description must be at least 10 characters').max(3000).trim(),
  category: z.string().min(1, 'Category is required').max(100).trim(),
  priceType: z.enum(PRICE_TYPES, { errorMap: () => ({ message: `Price type must be one of: ${PRICE_TYPES.join(', ')}` }) }),
  price: z.coerce.number().min(0, 'Price cannot be negative').optional(),
  availability: z.string().max(500).trim().optional(),
}).refine((d) => d.priceType === 'free' || d.priceType === 'negotiable' || d.price !== undefined, {
  message: 'Price is required for fixed and hourly price types',
  path: ['price'],
});

const updateServiceSchema = z.object({
  title: z.string().min(3).max(300).trim().optional(),
  description: z.string().min(10).max(3000).trim().optional(),
  category: z.string().max(100).trim().optional(),
  priceType: z.enum(PRICE_TYPES).optional(),
  price: z.coerce.number().min(0).optional(),
  availability: z.string().max(500).trim().optional(),
  status: z.enum(['active', 'inactive']).optional(),
}).refine((d) => Object.keys(d).length > 0, { message: 'Provide at least one field to update' });

const servicesQuerySchema = z.object({
  neighborhoodId: z.coerce.number().int().positive('Neighborhood ID is required'),
  category: z.string().max(100).optional(),
  priceType: z.enum(PRICE_TYPES).optional(),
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

module.exports = { createServiceSchema, updateServiceSchema, servicesQuerySchema, validate, validateQuery };
