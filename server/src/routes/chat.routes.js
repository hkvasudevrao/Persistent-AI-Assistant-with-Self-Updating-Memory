import { Router } from 'express';
import { createChatCompletion } from '../controllers/chat.controller.js';

const router = Router();

router.post('/', createChatCompletion);

export default router;
