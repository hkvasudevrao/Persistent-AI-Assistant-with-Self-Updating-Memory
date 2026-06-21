import { Router } from 'express';
import { deleteMemory, listMemories, updateMemory } from '../controllers/memory.controller.js';

const router = Router();

router.get('/', listMemories);
router.patch('/:id', updateMemory);
router.delete('/:id', deleteMemory);

export default router;
