'use strict';

const router = require('express').Router();
const marketplaceController = require('../controllers/marketplaceController');
const {
  createListingSchema, updateListingSchema, listingsQuerySchema, validate, validateQuery,
} = require('../validators/marketplaceValidator');
const authenticate = require('../../../common/middleware/authenticate');
const { uploadMultiple } = require('../../../common/middleware/upload');

router.use(authenticate);

router.post('/', validate(createListingSchema), marketplaceController.create);
router.post('/:id/images', uploadMultiple.array('images', 5), marketplaceController.uploadImages);
router.get('/', validateQuery(listingsQuerySchema), marketplaceController.list);
router.get('/:id', marketplaceController.getById);
router.patch('/:id', validate(updateListingSchema), marketplaceController.update);
router.delete('/:id', marketplaceController.remove);
router.post('/:id/view', marketplaceController.recordView);

module.exports = router;
