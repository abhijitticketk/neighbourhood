'use strict';

const router = require('express').Router();
const reportController = require('../controllers/reportController');
const { createReportSchema, validate } = require('../validators/reportValidator');
const authenticate = require('../../../common/middleware/authenticate');

router.use(authenticate);

router.post('/', validate(createReportSchema), reportController.create);

module.exports = router;
