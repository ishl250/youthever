import type { Server as HttpServer } from 'node:http';
import { Server } from 'socket.io';
import { COOKIE_SESSION_SENTINEL, ADMIN_SESSION_COOKIE } from '../src/lib/sessionCookies';
import { verifyApplicantChatToken, verifySessionToken } from './auth';
import { ApplicationModel } from './models';
import { getAllowedOrigins } from './origins';

export interface RealtimeMessage {
  id: string;
  applicationId: string;
  sender: 'applicant' | 'admin';
  senderName: string;
  body: string;
  createdAt: string;
}

let io: Server | null = null;

function parseCookies(header?: string): Record<string, string> {
  if (!header) return {};
  const cookies: Record<string, string> = {};
  for (const part of header.split(';')) {
    const separator = part.indexOf('=');
    if (separator < 0) continue;
    const name = part.slice(0, separator).trim();
    if (!name) continue;
    const raw = part.slice(separator + 1).trim();
    try {
      cookies[name] = decodeURIComponent(raw);
    } catch {
      cookies[name] = raw;
    }
  }
  return cookies;
}

function applicationRoom(applicationId: string): string {
  return `application:${applicationId}`;
}

export function initializeRealtime(httpServer: HttpServer): Server {
  io = new Server(httpServer, {
    path: '/socket.io',
    cors: {
      origin: [...getAllowedOrigins()],
      credentials: true,
      methods: ['GET', 'POST'],
    },
    transports: ['websocket', 'polling'],
  });

  io.use(async (socket, next) => {
    try {
      const handshake = socket.handshake.auth as {
        role?: string;
        token?: string;
        applicationId?: string;
      };
      const role = handshake.role;

      if (role === 'admin') {
        const cookies = parseCookies(socket.handshake.headers.cookie);
        const bearer =
          handshake.token && handshake.token !== COOKIE_SESSION_SENTINEL
            ? handshake.token
            : undefined;
        const token = bearer || cookies[ADMIN_SESSION_COOKIE];
        const session = token ? await verifySessionToken(token, 'admin') : null;
        if (!session) {
          next(new Error('unauthorized'));
          return;
        }
        socket.data.role = 'admin';
        socket.data.userId = session.sub;
        socket.data.userName = session.name;
        next();
        return;
      }

      if (role === 'applicant') {
        const claims = handshake.token ? verifyApplicantChatToken(handshake.token) : null;
        const applicationId = claims?.applicationId;
        if (!applicationId || (handshake.applicationId && handshake.applicationId !== applicationId)) {
          next(new Error('unauthorized'));
          return;
        }
        const application = await ApplicationModel.findOne({ id: applicationId }).select('id');
        if (!application) {
          next(new Error('unauthorized'));
          return;
        }
        socket.data.role = 'applicant';
        socket.data.applicationId = applicationId;
        socket.data.userName = 'Applicant';
        next();
        return;
      }

      next(new Error('unauthorized'));
    } catch {
      next(new Error('unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    const role = socket.data.role as 'admin' | 'applicant';
    if (role === 'admin') {
      socket.join('admins');
      const requestedId =
        typeof socket.handshake.auth?.applicationId === 'string'
          ? socket.handshake.auth.applicationId
          : '';
      if (requestedId) socket.join(applicationRoom(requestedId));
    } else if (role === 'applicant') {
      socket.join(applicationRoom(String(socket.data.applicationId)));
    }

    socket.on('application:join', (applicationId: unknown) => {
      if (typeof applicationId !== 'string' || !applicationId) return;
      if (role === 'admin') {
        socket.join(applicationRoom(applicationId));
        return;
      }
      if (applicationId === socket.data.applicationId) {
        socket.join(applicationRoom(applicationId));
      }
    });

    socket.on('application:leave', (applicationId: unknown) => {
      if (typeof applicationId === 'string' && applicationId) {
        socket.leave(applicationRoom(applicationId));
      }
    });
  });

  return io;
}

export function publishApplicationMessage(message: RealtimeMessage): void {
  if (!io) return;
  io.to(applicationRoom(message.applicationId)).to('admins').emit('application:message', message);
}

export function publishApplicationUpdated(
  applicationId: string,
  payload: { status: string; reviewedAt?: string; reviewNotes?: string }
): void {
  if (!io) return;
  io.to(applicationRoom(applicationId))
    .to('admins')
    .emit('application:updated', { applicationId, ...payload });
}
