'use strict';

const searchService = require('../services/searchService');
const { success } = require('../../../common/utils/response');

const search = async (req, res, next) => {
  try {
    const data = await searchService.search(req.query);
    success(res, 'Search results', data);
  } catch (err) {
    next(err);
  }
};

module.exports = { search };
