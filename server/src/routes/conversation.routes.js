import { Router } from 'express';
import { listConversations } from '../controllers/conversation.controller.js';

const router = Router();

router.get('/', listConversations);

export default router;
