'use strict';

const router = require('express').Router();
const searchController = require('../controllers/searchController');
const { searchQuerySchema, validateQuery } = require('../validators/searchValidator');
const authenticate = require('../../../common/middleware/authenticate');

router.use(authenticate);

router.get('/', validateQuery(searchQuerySchema), searchController.search);

module.exports = router;
