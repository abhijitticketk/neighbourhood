'use strict';

const router = require('express').Router();
const chatController = require('../controllers/chatController');
const { startConversationSchema, sendMessageSchema, messagesQuerySchema, validate, validateQuery } = require('../validators/chatValidator');
const authenticate = require('../../../common/middleware/authenticate');

const listQuerySchema = require('zod').object({
  page: require('zod').coerce.number().int().min(1).default(1),
  limit: require('zod').coerce.number().int().min(1).max(50).default(20),
});

router.use(authenticate);

router.post('/conversations', validate(startConversationSchema), chatController.startConversation);
router.get('/conversations', validateQuery(listQuerySchema), chatController.listConversations);
router.get('/conversations/:id/messages', validateQuery(messagesQuerySchema), chatController.getMessages);
router.post('/conversations/:id/messages', validate(sendMessageSchema), chatController.sendMessage);
router.post('/conversations/:id/read', chatController.markRead);

module.exports = router;
