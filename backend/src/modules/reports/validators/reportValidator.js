'use strict';

const { z } = require('zod');
const { validate } = require('../../auth/validators/authValidator');

const REPORT_TYPES = ['post', 'comment', 'listing', 'service', 'user'];
const REPORT_REASONS = ['spam', 'harassment', 'inappropriate', 'fraud', 'other'];

const createReportSchema = z.object({
  type: z.enum(REPORT_TYPES, { errorMap: () => ({ message: `Type must be one of: ${REPORT_TYPES.join(', ')}` }) }),
  targetId: z.coerce.number().int().positive('Target ID is required'),
  reason: z.enum(REPORT_REASONS, { errorMap: () => ({ message: `Reason must be one of: ${REPORT_REASONS.join(', ')}` }) }),
  description: z.string().max(500).trim().optional(),
});

module.exports = { createReportSchema, validate };
