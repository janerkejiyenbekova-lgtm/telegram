import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { Server } from 'socket.io';

import { memoryStore } from './data/memoryStore.js';
import authRoutes from './routes/auth.js';
import usersRoutes from './routes/users.js';
import chatsRoutes from './routes/chats.js';
import messagesRoutes from './routes/messages.js';
import uploadRoutes from './routes/upload.js';
import { setupSocket } from './socket/index.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  },
});

app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    database: memoryStore.useMongo ? 'mongodb' : 'in-memory',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/chats', chatsRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/upload', uploadRoutes);

setupSocket(io);

const PORT = process.env.PORT || 3001;
const MONGODB_URI = process.env.MONGODB_URI;

async function start() {
  if (MONGODB_URI) {
    try {
      await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 3000 });
      memoryStore.useMongo = true;
      console.log('Connected to MongoDB');
    } catch (err) {
      console.warn('MongoDB unavailable, running with in-memory store:', err.message);
      memoryStore.useMongo = false;
    }
  } else {
    console.log('No MONGODB_URI set — running with seeded in-memory store');
  }

  server.listen(PORT, () => {
    console.log(`Telegram Web Clone server listening on http://localhost:${PORT}`);
  });
}

start();
