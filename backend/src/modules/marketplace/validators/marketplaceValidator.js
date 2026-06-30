'use strict';

const { z } = require('zod');
const { validate } = require('../../auth/validators/authValidator');

const CONDITIONS = ['new', 'like_new', 'good', 'fair', 'poor'];

const createListingSchema = z.object({
  neighborhoodId: z.coerce.number().int().positive('Neighborhood ID is required'),
  title: z.string().min(3, 'Title must be at least 3 characters').max(300).trim(),
  description: z.string().min(10, 'Description must be at least 10 characters').max(3000).trim(),
  price: z.coerce.number().min(0, 'Price cannot be negative').optional(),
  isFree: z.boolean().default(false),
  isNegotiable: z.boolean().default(false),
  condition: z.enum(CONDITIONS, { errorMap: () => ({ message: `Condition must be one of: ${CONDITIONS.join(', ')}` }) }),
  category: z.string().min(1, 'Category is required').max(100).trim(),
}).refine((d) => d.isFree || d.price !== undefined, {
  message: 'Price is required unless the item is free',
  path: ['price'],
});

const updateListingSchema = z.object({
  title: z.string().min(3).max(300).trim().optional(),
  description: z.string().min(10).max(3000).trim().optional(),
  price: z.coerce.number().min(0).optional(),
  isFree: z.boolean().optional(),
  isNegotiable: z.boolean().optional(),
  condition: z.enum(CONDITIONS).optional(),
  category: z.string().max(100).trim().optional(),
  status: z.enum(['active', 'sold', 'reserved']).optional(),
}).refine((d) => Object.keys(d).length > 0, { message: 'Provide at least one field to update' });

const listingsQuerySchema = z.object({
  neighborhoodId: z.coerce.number().int().positive('Neighborhood ID is required'),
  category: z.string().max(100).optional(),
  condition: z.enum(CONDITIONS).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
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

module.exports = { createListingSchema, updateListingSchema, listingsQuerySchema, validate, validateQuery };
