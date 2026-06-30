'use strict';

const marketplaceService = require('../services/marketplaceService');
const { success, created } = require('../../../common/utils/response');

const create = async (req, res, next) => {
  try {
    const data = await marketplaceService.createListing(req.user.userId, req.body);
    created(res, 'Listing created', data);
  } catch (err) {
    next(err);
  }
};

const uploadImages = async (req, res, next) => {
  try {
    if (!req.files?.length) {
      return res.status(400).json({ success: false, message: 'At least one image is required', errors: [] });
    }
    const data = await marketplaceService.uploadListingImages(req.user.userId, Number(req.params.id), req.files);
    success(res, 'Images uploaded', data);
  } catch (err) {
    next(err);
  }
};

const list = async (req, res, next) => {
  try {
    const data = await marketplaceService.getListings(req.query, req.user.userId);
    success(res, 'Listings fetched', data);
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const data = await marketplaceService.getListingById(Number(req.params.id), req.user.userId);
    success(res, 'Listing fetched', data);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const data = await marketplaceService.updateListing(Number(req.params.id), req.user.userId, req.body, req.user.role);
    success(res, 'Listing updated', data);
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await marketplaceService.deleteListing(Number(req.params.id), req.user.userId, req.user.role);
    success(res, 'Listing deleted');
  } catch (err) {
    next(err);
  }
};

const recordView = async (req, res, next) => {
  try {
    await marketplaceService.recordView(Number(req.params.id));
    success(res, 'View recorded');
  } catch (err) {
    next(err);
  }
};

module.exports = { create, uploadImages, list, getById, update, remove, recordView };
