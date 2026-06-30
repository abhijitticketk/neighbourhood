'use strict';

const userService = require('../services/userService');
const { success } = require('../../../common/utils/response');

const getMe = async (req, res, next) => {
  try {
    const data = await userService.getMyProfile(req.user.userId);
    success(res, 'Profile fetched', data);
  } catch (err) {
    next(err);
  }
};

const updateMe = async (req, res, next) => {
  try {
    const data = await userService.updateMyProfile(req.user.userId, req.body);
    success(res, 'Profile updated', data);
  } catch (err) {
    next(err);
  }
};

const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Image file is required', errors: [] });
    }
    const data = await userService.uploadAvatar(req.user.userId, req.file.buffer);
    success(res, 'Avatar uploaded', data);
  } catch (err) {
    next(err);
  }
};

const deleteAvatar = async (req, res, next) => {
  try {
    await userService.deleteAvatar(req.user.userId);
    success(res, 'Avatar removed');
  } catch (err) {
    next(err);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const data = await userService.getUserById(Number(req.params.id));
    success(res, 'User fetched', data);
  } catch (err) {
    next(err);
  }
};

module.exports = { getMe, updateMe, uploadAvatar, deleteAvatar, getUserById };
