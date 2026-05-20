import { asyncHandler } from '../utils/asyncHandler.js';
import ContactMessage from '../models/ContactMessage.js';

export const createMessage = asyncHandler(async (req, res) => {
  const msg = await ContactMessage.create(req.body);
  res.status(201).json({ success: true, data: msg, message: 'Message received successfully' });
});

export const getMessages = asyncHandler(async (req, res) => {
  const messages = await ContactMessage.find().sort({ createdAt: -1 });
  res.json({ success: true, data: messages });
});

export const markRead = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true });
  if (!message) { res.status(404); throw new Error('Message not found'); }
  res.json({ success: true, data: message });
});
