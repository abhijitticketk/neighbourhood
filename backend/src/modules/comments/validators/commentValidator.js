'use strict';

const { z } = require('zod');
const { validate } = require('../../auth/validators/authValidator');

const createCommentSchema = z.object({
  content: z.string().min(1, 'Comment cannot be empty').max(2000).trim(),
  parentId: z.coerce.number().int().positive().optional(),
  isAnonymous: z.boolean().default(false),
});

module.exports = { createCommentSchema, validate };
