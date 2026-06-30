'use strict';

const router = require('express').Router();
const serviceController = require('../controllers/serviceController');
const {
  createServiceSchema, updateServiceSchema, servicesQuerySchema, validate, validateQuery,
} = require('../validators/serviceValidator');
const authenticate = require('../../../common/middleware/authenticate');
const { uploadMultiple } = require('../../../common/middleware/upload');

router.use(authenticate);

router.post('/', validate(createServiceSchema), serviceController.create);
router.post('/:id/images', uploadMultiple.array('images', 5), serviceController.uploadImages);
router.get('/', validateQuery(servicesQuerySchema), serviceController.list);
router.get('/:id', serviceController.getById);
router.patch('/:id', validate(updateServiceSchema), serviceController.update);
router.delete('/:id', serviceController.remove);
router.post('/:id/view', serviceController.recordView);

module.exports = router;
