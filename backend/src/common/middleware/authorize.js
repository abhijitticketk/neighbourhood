'use strict';

const AppError = require('../errors/AppError');

/**
 * RBAC middleware. Usage: authorize('admin') or authorize('admin', 'moderator')
 */
const authorize = (...roles) => (req, _res, next) => {
  if (!req.user) return next(new AppError('Authentication required', 401));
  if (!roles.includes(req.user.role)) return next(new AppError('Insufficient permissions', 403));
  next();
};

module.exports = authorize;
