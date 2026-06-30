'use strict';

const serviceService = require('../services/serviceService');
const { success, created } = require('../../../common/utils/response');

const create = async (req, res, next) => {
  try {
    const data = await serviceService.createService(req.user.userId, req.body);
    created(res, 'Service listing created', data);
  } catch (err) {
    next(err);
  }
};

const uploadImages = async (req, res, next) => {
  try {
    if (!req.files?.length) {
      return res.status(400).json({ success: false, message: 'At least one image is required', errors: [] });
    }
    const data = await serviceService.uploadServiceImages(req.user.userId, Number(req.params.id), req.files);
    success(res, 'Images uploaded', data);
  } catch (err) {
    next(err);
  }
};

const list = async (req, res, next) => {
  try {
    const data = await serviceService.getServices(req.query, req.user.userId);
    success(res, 'Services fetched', data);
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const data = await serviceService.getServiceById(Number(req.params.id), req.user.userId);
    success(res, 'Service fetched', data);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const data = await serviceService.updateService(Number(req.params.id), req.user.userId, req.body, req.user.role);
    success(res, 'Service updated', data);
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await serviceService.deleteService(Number(req.params.id), req.user.userId, req.user.role);
    success(res, 'Service listing deleted');
  } catch (err) {
    next(err);
  }
};

const recordView = async (req, res, next) => {
  try {
    await serviceService.recordView(Number(req.params.id));
    success(res, 'View recorded');
  } catch (err) {
    next(err);
  }
};

module.exports = { create, uploadImages, list, getById, update, remove, recordView };
