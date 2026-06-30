'use strict';

const adminService = require('../services/adminService');
const { success } = require('../../../common/utils/response');

const getReports = async (req, res, next) => {
  try {
    const data = await adminService.getReports(req.query);
    success(res, 'Reports fetched', data);
  } catch (err) {
    next(err);
  }
};

const reviewReport = async (req, res, next) => {
  try {
    await adminService.reviewReport(Number(req.params.id), req.user.userId, req.body.status);
    success(res, 'Report updated');
  } catch (err) {
    next(err);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const data = await adminService.getUsers(req.query);
    success(res, 'Users fetched', data);
  } catch (err) {
    next(err);
  }
};

const updateUser = async (req, res, next) => {
  try {
    await adminService.updateUser(Number(req.params.id), req.body, req.user.userId);
    success(res, 'User updated');
  } catch (err) {
    next(err);
  }
};

const getStats = async (req, res, next) => {
  try {
    const data = await adminService.getStats();
    success(res, 'Stats fetched', data);
  } catch (err) {
    next(err);
  }
};

module.exports = { getReports, reviewReport, getUsers, updateUser, getStats };
