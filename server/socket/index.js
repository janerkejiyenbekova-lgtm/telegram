import { memoryStore } from '../data/memoryStore.js';

export function setupSocket(io) {
  const onlineUsers = new Map();

  io.on('connection', (socket) => {
    const userId = socket.handshake.auth?.userId;
    if (userId) {
      onlineUsers.set(userId, socket.id);
      io.emit('user:status', { userId, online: true, lastSeen: new Date().toISOString() });
    }

    socket.on('chat:join', (chatId) => {
      socket.join(chatId);
    });

    socket.on('message:send', (message) => {
      if (!memoryStore.useMongo && !memoryStore.messages.some((m) => m.id === message.id)) {
        memoryStore.messages.push(message);
      }
      socket.to(message.chatId).emit('message:new', message);
    });

    socket.on('message:edit', (payload) => {
      socket.to(payload.chatId).emit('message:edited', payload);
    });

    socket.on('message:delete', (payload) => {
      socket.to(payload.chatId).emit('message:deleted', payload);
    });

    socket.on('message:reaction', (payload) => {
      socket.to(payload.chatId).emit('message:reacted', payload);
    });

    socket.on('typing:start', ({ chatId, userId: uid }) => {
      socket.to(chatId).emit('typing:update', { chatId, userId: uid, isTyping: true });
    });

    socket.on('typing:stop', ({ chatId, userId: uid }) => {
      socket.to(chatId).emit('typing:update', { chatId, userId: uid, isTyping: false });
    });

    socket.on('messages:read', ({ chatId, readerId }) => {
      socket.to(chatId).emit('messages:read_ack', { chatId, readerId });
    });

    socket.on('disconnect', () => {
      if (userId) {
        onlineUsers.delete(userId);
        io.emit('user:status', {
          userId,
          online: false,
          lastSeen: new Date().toISOString(),
        });
      }
    });
  });
}
