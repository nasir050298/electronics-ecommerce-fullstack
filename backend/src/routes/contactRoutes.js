import express from 'express';
import { createMessage, getMessages, markRead } from '../controllers/contactController.js';
import { protect, admin } from '../middleware/authMiddleware.js';
const router = express.Router();
router.post('/', createMessage);
router.get('/', protect, admin, getMessages);
router.put('/:id/read', protect, admin, markRead);
export default router;
