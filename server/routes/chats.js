import express from 'express';
import Chat from '../models/Chat.js';
import { memoryStore } from '../data/memoryStore.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

const mapChat = (c) => ({
  ...c,
  id: c.id || c._id?.toString(),
});

router.get('/', authMiddleware, async (req, res) => {
  if (memoryStore.useMongo) {
    const chats = await Chat.find({ participants: req.user.id }).lean();
    return res.json({ chats: chats.map(mapChat) });
  }
  const chats = memoryStore.chats.filter(
    (c) => c.participants.includes(req.user.id) || c.type === 'channel'
  );
  return res.json({ chats });
});

router.post('/', authMiddleware, async (req, res) => {
  const { type, title, description, participants = [], username } = req.body;
  const allParticipants = Array.from(new Set([req.user.id, ...participants]));

  if (memoryStore.useMongo) {
    const chat = await Chat.create({
      type: type || 'group',
      title,
      description: description || '',
      username: username || '',
      participants: allParticipants,
      members: allParticipants.map((uid) => ({
        userId: uid,
        role: uid === req.user.id ? 'owner' : 'member',
      })),
      subscriberCount: type === 'channel' ? allParticipants.length : 0,
    });
    return res.status(201).json({ chat: mapChat(chat.toObject()) });
  }

  const newChat = {
    id: `chat-${Date.now()}`,
    type: type || 'group',
    title,
    username: username || '',
    description: description || '',
    avatarColor: '#3390EC',
    participants: allParticipants,
    members: allParticipants.map((uid) => ({
      userId: uid,
      role: uid === req.user.id ? 'owner' : 'member',
      joinedAt: new Date().toISOString(),
    })),
    subscriberCount: type === 'channel' ? 1 : 0,
    isPinned: false,
    isMuted: false,
    isArchived: false,
    unreadCount: 0,
    updatedAt: new Date().toISOString(),
  };
  memoryStore.chats.unshift(newChat);
  return res.status(201).json({ chat: newChat });
});

router.patch('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;
  if (memoryStore.useMongo) {
    const chat = await Chat.findByIdAndUpdate(id, { $set: req.body }, { new: true }).lean();
    if (!chat) return res.status(404).json({ error: 'Chat not found' });
    return res.json({ chat: mapChat(chat) });
  }
  const chat = memoryStore.chats.find((c) => c.id === id);
  if (!chat) return res.status(404).json({ error: 'Chat not found' });
  Object.assign(chat, req.body);
  return res.json({ chat });
});

export default router;
