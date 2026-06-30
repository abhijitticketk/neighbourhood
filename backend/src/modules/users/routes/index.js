'use strict';

const router = require('express').Router();
const userController = require('../controllers/userController');
const { updateProfileSchema, validate } = require('../validators/userValidator');
const authenticate = require('../../../common/middleware/authenticate');
const { upload } = require('../../../common/middleware/upload');

router.use(authenticate);

// /me routes must be declared before /:id to avoid route conflict
router.get('/me', userController.getMe);
router.patch('/me', validate(updateProfileSchema), userController.updateMe);
router.post('/me/avatar', upload.single('avatar'), userController.uploadAvatar);
router.delete('/me/avatar', userController.deleteAvatar);

router.get('/:id', userController.getUserById);

module.exports = router;
