'use strict';

const neighborhoodRepo = require('../repositories/neighborhoodRepository');
const AppError = require('../../../common/errors/AppError');
const { formatNeighborhood } = require('../dto/neighborhoodDto');

const MAX_NEIGHBORHOODS_PER_USER = 3;

const createNeighborhood = async (userId, data) => {
  const neighborhoodId = await neighborhoodRepo.create({ ...data, createdBy: userId });

  // Auto-join creator; set as primary if it's their first
  const count = await neighborhoodRepo.getMembershipCount(userId);
  const isPrimary = count === 0;
  await neighborhoodRepo.joinNeighborhood(userId, neighborhoodId, isPrimary);

  const neighborhood = await neighborhoodRepo.findById(neighborhoodId, userId);
  return formatNeighborhood(neighborhood);
};

const listNeighborhoods = async (filters, userId) => {
  const { rows, total } = await neighborhoodRepo.findAll({ ...filters, userId });
  const limit = filters.limit;
  const page = filters.page;

  return {
    items: rows.map(formatNeighborhood),
    total,
    page,
    limit,
    hasMore: page * limit < total,
  };
};

const getNeighborhoodById = async (id, userId) => {
  const neighborhood = await neighborhoodRepo.findById(id, userId);
  if (!neighborhood) throw new AppError('Neighborhood not found', 404);
  return formatNeighborhood(neighborhood);
};

const getMyNeighborhoods = async (userId) => {
  const rows = await neighborhoodRepo.findByUser(userId);
  return rows.map(formatNeighborhood);
};

const joinNeighborhood = async (userId, neighborhoodId) => {
  const existing = await neighborhoodRepo.findMembership(userId, neighborhoodId);
  if (existing) throw new AppError('Already a member of this neighborhood', 409);

  const neighborhood = await neighborhoodRepo.findById(neighborhoodId, userId);
  if (!neighborhood) throw new AppError('Neighborhood not found', 404);

  const count = await neighborhoodRepo.getMembershipCount(userId);
  if (count >= MAX_NEIGHBORHOODS_PER_USER) {
    throw new AppError(`You can join at most ${MAX_NEIGHBORHOODS_PER_USER} neighborhoods`, 400);
  }

  const isPrimary = count === 0;
  await neighborhoodRepo.joinNeighborhood(userId, neighborhoodId, isPrimary);

  return formatNeighborhood(await neighborhoodRepo.findById(neighborhoodId, userId));
};

const leaveNeighborhood = async (userId, neighborhoodId) => {
  const membership = await neighborhoodRepo.findMembership(userId, neighborhoodId);
  if (!membership) throw new AppError('You are not a member of this neighborhood', 404);

  const count = await neighborhoodRepo.getMembershipCount(userId);
  if (count === 1) throw new AppError('You must remain in at least one neighborhood', 400);

  await neighborhoodRepo.leaveNeighborhood(userId, neighborhoodId);

  if (membership.is_primary) {
    await neighborhoodRepo.promoteOldestToPrimary(userId);
  }
};

module.exports = {
  createNeighborhood,
  listNeighborhoods,
  getNeighborhoodById,
  getMyNeighborhoods,
  joinNeighborhood,
  leaveNeighborhood,
};
