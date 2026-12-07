import { io, type Socket } from 'socket.io-client';

const API_BASE_URL = (import.meta.env?.VITE_API_URL || '').trim().replace(/\/$/, '');

let socket: Socket | null = null;
let socketKey = '';

export function getRealtimeSocket(options: {
  role: 'admin' | 'applicant';
  token: string;
  applicationId?: string;
}): Socket {
  const key = `${options.role}:${options.applicationId || ''}:${options.token}`;
  if (socket && socketKey === key) {
    if (!socket.connected) socket.connect();
    return socket;
  }

  socket?.disconnect();
  socketKey = key;
  socket = io(API_BASE_URL || undefined, {
    withCredentials: true,
    transports: ['websocket', 'polling'],
    auth: {
      role: options.role,
      token: options.token,
      applicationId: options.applicationId,
    },
  });

  return socket;
}
