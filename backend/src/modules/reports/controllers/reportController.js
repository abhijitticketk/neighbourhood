'use strict';

const reportService = require('../services/reportService');
const { success } = require('../../../common/utils/response');

const create = async (req, res, next) => {
  try {
    await reportService.createReport(req.user.userId, req.body);
    success(res, 'Report submitted successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = { create };
