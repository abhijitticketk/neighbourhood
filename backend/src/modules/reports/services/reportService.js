'use strict';

const reportRepo = require('../repositories/reportRepository');
const AppError = require('../../../common/errors/AppError');

const createReport = async (reporterId, { type, targetId, reason, description }) => {
  if (type === 'user' && targetId === reporterId) {
    throw new AppError('You cannot report yourself', 400);
  }

  const duplicate = await reportRepo.findDuplicate(reporterId, type, targetId);
  if (duplicate) throw new AppError('You have already reported this content', 409);

  await reportRepo.create({ reporterId, type, targetId, reason, description });
};

module.exports = { createReport };
