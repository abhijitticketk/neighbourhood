'use strict';

const adminRepo = require('../repositories/adminRepository');
const AppError = require('../../../common/errors/AppError');

const getReports = async (filters) => {
  const { rows, total } = await adminRepo.findReports(filters);
  return {
    items: rows,
    total,
    page: filters.page,
    limit: filters.limit,
    hasMore: filters.page * filters.limit < total,
  };
};

const reviewReport = async (id, reviewerId, status) => {
  const updated = await adminRepo.reviewReport(id, reviewerId, status);
  if (!updated) throw new AppError('Report not found', 404);
};

const getUsers = async (filters) => {
  const { rows, total } = await adminRepo.findUsers(filters);
  return {
    items: rows.map((u) => ({
      id: u.id,
      phone: u.phone,
      name: u.name || null,
      role: u.role,
      isActive: Boolean(Number(u.is_active)),
      isVerified: Boolean(Number(u.is_verified)),
      neighborhoodCount: Number(u.neighborhood_count),
      createdAt: u.created_at,
    })),
    total,
    page: filters.page,
    limit: filters.limit,
    hasMore: filters.page * filters.limit < total,
  };
};

const updateUser = async (id, updates, adminId) => {
  if (id === adminId) throw new AppError('You cannot modify your own account via admin panel', 400);
  const updated = await adminRepo.updateUser(id, updates);
  if (!updated) throw new AppError('User not found', 404);
};

const getStats = async () => {
  return adminRepo.getStats();
};

module.exports = { getReports, reviewReport, getUsers, updateUser, getStats };
