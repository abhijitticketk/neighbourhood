'use strict';

const neighborhoodService = require('../services/neighborhoodService');
const { success, created } = require('../../../common/utils/response');

const create = async (req, res, next) => {
  try {
    const data = await neighborhoodService.createNeighborhood(req.user.userId, req.body);
    created(res, 'Neighborhood created', data);
  } catch (err) {
    next(err);
  }
};

const list = async (req, res, next) => {
  try {
    const data = await neighborhoodService.listNeighborhoods(req.query, req.user.userId);
    success(res, 'Neighborhoods fetched', data);
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const data = await neighborhoodService.getNeighborhoodById(Number(req.params.id), req.user.userId);
    success(res, 'Neighborhood fetched', data);
  } catch (err) {
    next(err);
  }
};

const getMyNeighborhoods = async (req, res, next) => {
  try {
    const data = await neighborhoodService.getMyNeighborhoods(req.user.userId);
    success(res, 'My neighborhoods fetched', { items: data });
  } catch (err) {
    next(err);
  }
};

const join = async (req, res, next) => {
  try {
    const data = await neighborhoodService.joinNeighborhood(req.user.userId, Number(req.params.id));
    success(res, 'Joined neighborhood', data);
  } catch (err) {
    next(err);
  }
};

const leave = async (req, res, next) => {
  try {
    await neighborhoodService.leaveNeighborhood(req.user.userId, Number(req.params.id));
    success(res, 'Left neighborhood');
  } catch (err) {
    next(err);
  }
};

module.exports = { create, list, getById, getMyNeighborhoods, join, leave };
