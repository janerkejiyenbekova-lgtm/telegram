import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { memoryStore } from '../data/memoryStore.js';
import { signToken, authMiddleware } from '../middleware/auth.js';

const router = express.Router();

const sanitizeUser = (u) => ({
  id: u.id || u._id?.toString(),
  name: u.name,
  username: u.username,
  phone: u.phone || '',
  bio: u.bio || '',
  avatar: u.avatar || '',
  avatarColor: u.avatarColor || '#3390EC',
  online: Boolean(u.online),
  lastSeen: u.lastSeen instanceof Date ? u.lastSeen.toISOString() : u.lastSeen,
});

router.post('/register', async (req, res) => {
  try {
    const { name, username, phone, password } = req.body;
    if (!name || !username || !password) {
      return res.status(400).json({ error: 'Name, username, and password are required' });
    }
    const cleanUsername = username.toLowerCase().trim().replace(/^@/, '');
    const passwordHash = await bcrypt.hash(password, 10);

    if (memoryStore.useMongo) {
      const existing = await User.findOne({ username: cleanUsername });
      if (existing) return res.status(409).json({ error: 'Username already taken' });

      const user = await User.create({
        name: name.trim(),
        username: cleanUsername,
        phone: phone || '',
        passwordHash,
        online: true,
      });
      const token = signToken(user);
      return res.status(201).json({ token, user: sanitizeUser(user) });
    }

    const exists = memoryStore.users.find((u) => u.username === cleanUsername);
    if (exists) return res.status(409).json({ error: 'Username already taken' });

    const newUser = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      username: cleanUsername,
      phone: phone || '',
      passwordHash,
      bio: 'Hey there! I am using Telegram Web.',
      avatarColor: '#3390EC',
      online: true,
      lastSeen: new Date().toISOString(),
      isContact: true,
      isBlocked: false,
    };
    memoryStore.users.push(newUser);
    const token = signToken(newUser);
    return res.status(201).json({ token, user: sanitizeUser(newUser) });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }
    const cleanUsername = username.toLowerCase().trim().replace(/^@/, '');

    if (memoryStore.useMongo) {
      const user = await User.findOne({ username: cleanUsername });
      if (!user) return res.status(401).json({ error: 'Invalid credentials' });
      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
      user.online = true;
      await user.save();
      const token = signToken(user);
      return res.json({ token, user: sanitizeUser(user) });
    }

    const user = memoryStore.users.find((u) => u.username === cleanUsername);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    user.online = true;
    const token = signToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Login failed' });
  }
});

router.get('/me', authMiddleware, async (req, res) => {
  try {
    if (memoryStore.useMongo) {
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ error: 'User not found' });
      return res.json({ user: sanitizeUser(user) });
    }
    const user = memoryStore.users.find((u) => u.id === req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
