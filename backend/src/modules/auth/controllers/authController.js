'use strict';

const authService = require('../services/authService');
const { success } = require('../../../common/utils/response');

const verify = async (req, res, next) => {
  try {
    const { idToken, deviceType, fcmToken } = req.body;
    const result = await authService.verifyAndLogin(idToken, deviceType, fcmToken);
    const statusCode = result.isNewUser ? 201 : 200;
    const message = result.isNewUser ? 'Account created' : 'Login successful';
    res.status(statusCode).json({ success: true, message, data: result });
  } catch (err) {
    next(err);
  }
};

const refresh = async (req, res, next) => {
  try {
    const data = await authService.refreshAccessToken(req.body.refreshToken);
    success(res, 'Token refreshed', data);
  } catch (err) {
    next(err);
  }
};

const logout = async (req, res, next) => {
  try {
    await authService.logout(req.body.refreshToken);
    success(res, 'Logged out successfully');
  } catch (err) {
    next(err);
  }
};

const registerDeviceToken = async (req, res, next) => {
  try {
    const { fcmToken, deviceType } = req.body;
    await authService.registerDeviceToken(req.user.userId, fcmToken, deviceType);
    success(res, 'Device token registered');
  } catch (err) {
    next(err);
  }
};

module.exports = { verify, refresh, logout, registerDeviceToken };
