'use strict';

const postService = require('../services/postService');
const { success, created } = require('../../../common/utils/response');

const create = async (req, res, next) => {
  try {
    const data = await postService.createPost(req.user.userId, req.body);
    created(res, 'Post created', data);
  } catch (err) {
    next(err);
  }
};

const uploadImages = async (req, res, next) => {
  try {
    if (!req.files?.length) {
      return res.status(400).json({ success: false, message: 'At least one image is required', errors: [] });
    }
    const data = await postService.uploadPostImages(req.user.userId, Number(req.params.id), req.files);
    success(res, 'Images uploaded', data);
  } catch (err) {
    next(err);
  }
};

const getFeed = async (req, res, next) => {
  try {
    const data = await postService.getFeed(req.query, req.user.userId);
    success(res, 'Feed fetched', data);
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const data = await postService.getPostById(Number(req.params.id), req.user.userId);
    success(res, 'Post fetched', data);
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await postService.deletePost(Number(req.params.id), req.user.userId, req.user.role);
    success(res, 'Post deleted');
  } catch (err) {
    next(err);
  }
};

const recordView = async (req, res, next) => {
  try {
    await postService.recordView(Number(req.params.id));
    success(res, 'View recorded');
  } catch (err) {
    next(err);
  }
};

module.exports = { create, uploadImages, getFeed, getById, remove, recordView };
