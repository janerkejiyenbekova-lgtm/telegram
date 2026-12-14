import express from 'express';
import User from '../models/User.js';
import { memoryStore } from '../data/memoryStore.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

const sanitize = (u) => ({
  id: u.id || u._id?.toString(),
  name: u.name,
  username: u.username,
  phone: u.phone || '',
  bio: u.bio || '',
  avatar: u.avatar || '',
  avatarColor: u.avatarColor || '#3390EC',
  online: Boolean(u.online),
  lastSeen: u.lastSeen instanceof Date ? u.lastSeen.toISOString() : u.lastSeen,
  isContact: u.isContact ?? true,
  isBlocked: u.isBlocked ?? false,
});

router.get('/', authMiddleware, async (_req, res) => {
  if (memoryStore.useMongo) {
    const users = await User.find().lean();
    return res.json({ users: users.map(sanitize) });
  }
  return res.json({ users: memoryStore.users.map(sanitize) });
});

router.patch('/profile', authMiddleware, async (req, res) => {
  const { name, username, phone, bio, avatar } = req.body;
  if (memoryStore.useMongo) {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: { name, username, phone, bio, avatar } },
      { new: true }
    );
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json({ user: sanitize(user) });
  }

  const user = memoryStore.users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  if (name !== undefined) user.name = name;
  if (username !== undefined) user.username = username.toLowerCase().replace(/^@/, '');
  if (phone !== undefined) user.phone = phone;
  if (bio !== undefined) user.bio = bio;
  if (avatar !== undefined) user.avatar = avatar;
  return res.json({ user: sanitize(user) });
});

export default router;
