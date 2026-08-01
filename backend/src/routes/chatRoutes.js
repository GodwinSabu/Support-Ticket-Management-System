import express from 'express';
import { body } from 'express-validator';
import { sendMessage, getChatHistory, clearChatHistory } from '../controllers/chatController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.post(
  '/',
  [body('message').trim().notEmpty().withMessage('Message is required')],
  validate,
  sendMessage
);
router.get('/history', getChatHistory);
router.delete('/history', clearChatHistory);

export default router;