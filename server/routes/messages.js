import express from 'express';
import Message from '../models/Message.js';
import { memoryStore } from '../data/memoryStore.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

const mapMessage = (m) => ({
  ...m,
  id: m.id || m._id?.toString(),
});

router.get('/:chatId', authMiddleware, async (req, res) => {
  const { chatId } = req.params;
  if (memoryStore.useMongo) {
    const messages = await Message.find({ chatId }).sort({ createdAt: 1 }).lean();
    return res.json({ messages: messages.map(mapMessage) });
  }
  const messages = memoryStore.messages.filter((m) => m.chatId === chatId);
  return res.json({ messages });
});

router.post('/', authMiddleware, async (req, res) => {
  const { chatId, type = 'text', text = '', attachment, replyToId, forwardedFrom } = req.body;
  if (memoryStore.useMongo) {
    const msg = await Message.create({
      chatId,
      senderId: req.user.id,
      type,
      text,
      attachment,
      replyToId,
      forwardedFrom,
      status: 'sent',
    });
    return res.status(201).json({ message: mapMessage(msg.toObject()) });
  }

  const newMsg = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    chatId,
    senderId: req.user.id,
    type,
    text,
    attachment,
    replyToId,
    forwardedFrom,
    reactions: [],
    status: 'sent',
    createdAt: new Date().toISOString(),
  };
  memoryStore.messages.push(newMsg);
  return res.status(201).json({ message: newMsg });
});

router.patch('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;
  const { text, reactions, isPinned } = req.body;
  if (memoryStore.useMongo) {
    const update = {};
    if (text !== undefined) {
      update.text = text;
      update.isEdited = true;
    }
    if (reactions !== undefined) update.reactions = reactions;
    if (isPinned !== undefined) update.isPinned = isPinned;
    const msg = await Message.findByIdAndUpdate(id, { $set: update }, { new: true }).lean();
    if (!msg) return res.status(404).json({ error: 'Message not found' });
    return res.json({ message: mapMessage(msg) });
  }

  const msg = memoryStore.messages.find((m) => m.id === id);
  if (!msg) return res.status(404).json({ error: 'Message not found' });
  if (text !== undefined) {
    msg.text = text;
    msg.isEdited = true;
  }
  if (reactions !== undefined) msg.reactions = reactions;
  if (isPinned !== undefined) msg.isPinned = isPinned;
  return res.json({ message: msg });
});

router.delete('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;
  if (memoryStore.useMongo) {
    await Message.findByIdAndDelete(id);
    return res.json({ deleted: true, id });
  }
  memoryStore.messages = memoryStore.messages.filter((m) => m.id !== id);
  return res.json({ deleted: true, id });
});

export default router;
