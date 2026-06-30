'use strict';

const success = (res, message = 'Success', data = {}, statusCode = 200) =>
  res.status(statusCode).json({ success: true, message, data });

const created = (res, message = 'Created successfully', data = {}) =>
  res.status(201).json({ success: true, message, data });

const error = (res, message = 'Something went wrong', errors = [], statusCode = 500) =>
  res.status(statusCode).json({ success: false, message, errors });

module.exports = { success, created, error };
