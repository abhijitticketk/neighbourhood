'use strict';

const { z } = require('zod');
const { validate } = require('../../auth/validators/authValidator');

const updateProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100).trim().optional(),
  bio: z.string().max(300, 'Bio cannot exceed 300 characters').trim().optional(),
}).refine((data) => Object.keys(data).length > 0, {
  message: 'Provide at least one field to update',
});

module.exports = { updateProfileSchema, validate };
