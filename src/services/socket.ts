import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function connectSocket(userId: string): Socket {
  if (socket && socket.connected) return socket;

  socket = io('/', {
    auth: { userId },
    transports: ['websocket', 'polling'],
    reconnectionAttempts: 3,
  });

  return socket;
}

export function getSocket(): Socket | null {
  return socket;
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
