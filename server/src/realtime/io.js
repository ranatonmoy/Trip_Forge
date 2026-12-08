import { Server } from 'socket.io';
import db from '../config/db.js';
import { env } from '../config/env.js';
import { verifyToken } from '../utils/jwt.js';

let io = null;

function extractToken(socket) {
  const authToken = socket.handshake.auth?.token;
  if (typeof authToken === 'string' && authToken.trim()) {
    return authToken.startsWith('Bearer ') ? authToken.slice(7).trim() : authToken.trim();
  }
  const header = socket.handshake.headers?.authorization || '';
  if (typeof header === 'string' && header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  return '';
}

export function initSocket(httpServer) {
  const allowAllOrigins = env.corsOrigins.includes('*');

  io = new Server(httpServer, {
    cors: allowAllOrigins
      ? { origin: '*', credentials: false }
      : {
          origin(origin, callback) {
            if (!origin || env.corsOrigins.includes(origin)) {
              return callback(null, true);
            }
            return callback(new Error('Origin not allowed by CORS'), false);
          },
          credentials: true,
        },
  });

  io.use(async (socket, next) => {
    try {
      const token = extractToken(socket);
      if (!token) {
        return next(new Error('Authentication required.'));
      }
      const payload = verifyToken(token);
      const user = await db('users').where({ id: payload.sub }).first();
      if (!user) {
        return next(new Error('Invalid or expired token.'));
      }
      socket.user = { id: user.id, name: user.name, email: user.email };
      return next();
    } catch {
      return next(new Error('Invalid or expired token.'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = socket.user.id;
    socket.join(`user:${userId}`);

    try {
      const memberships = await db('trip_members')
        .where({ user_id: userId, status: 'approved' })
        .select('trip_id');
      for (const m of memberships) {
        socket.join(`trip:${m.trip_id}`);
      }
    } catch {
      // Non-fatal: client can still join rooms on demand
    }

    socket.on('trip:join', async (tripId) => {
      if (typeof tripId !== 'string' || !tripId) return;
      try {
        const membership = await db('trip_members')
          .where({ trip_id: tripId, user_id: userId, status: 'approved' })
          .first();
        if (membership) {
          socket.join(`trip:${tripId}`);
        }
      } catch {
        // Ignore
      }
    });

    socket.on('trip:leave', (tripId) => {
      if (typeof tripId !== 'string' || !tripId) return;
      socket.leave(`trip:${tripId}`);
    });
  });

  return io;
}

export function getIO() {
  return io;
}

export function emitToUser(userId, event, payload) {
  if (!io || !userId) return;
  io.to(`user:${userId}`).emit(event, payload);
}

export function emitToTrip(tripId, event, payload) {
  if (!io || !tripId) return;
  io.to(`trip:${tripId}`).emit(event, payload);
}

export function joinUserSocketsToTrip(userId, tripId) {
  if (!io || !userId || !tripId) return;
  io.in(`user:${userId}`).socketsJoin(`trip:${tripId}`);
}

export function removeUserSocketsFromTrip(userId, tripId) {
  if (!io || !userId || !tripId) return;
  io.in(`user:${userId}`).socketsLeave(`trip:${tripId}`);
}
