'use strict';

const router = require('express').Router();
const neighborhoodController = require('../controllers/neighborhoodController');
const { createNeighborhoodSchema, listNeighborhoodsSchema, validate, validateQuery } = require('../validators/neighborhoodValidator');
const authenticate = require('../../../common/middleware/authenticate');

router.use(authenticate);

// /me must come before /:id
router.get('/me', neighborhoodController.getMyNeighborhoods);

router.post('/', validate(createNeighborhoodSchema), neighborhoodController.create);
router.get('/', validateQuery(listNeighborhoodsSchema), neighborhoodController.list);
router.get('/:id', neighborhoodController.getById);
router.post('/:id/join', neighborhoodController.join);
router.delete('/:id/leave', neighborhoodController.leave);

module.exports = router;
