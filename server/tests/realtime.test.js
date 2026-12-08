import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { io as ioClient } from 'socket.io-client';

const TEST_DB_PATH = './data/test-realtime.sqlite';
process.env.DB_FILENAME = TEST_DB_PATH;
process.env.NODE_ENV = 'test';

let app;
let db;
let httpServer;
let ioServer;
let baseUrl;

function waitForSocketEvent(socket, eventName, predicate = () => true, timeoutMs = 4000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.off(eventName, onEvent);
      reject(new Error(`Timed out waiting for socket event "${eventName}"`));
    }, timeoutMs);

    function onEvent(payload) {
      if (!predicate(payload)) return;
      clearTimeout(timer);
      socket.off(eventName, onEvent);
      resolve(payload);
    }

    socket.on(eventName, onEvent);
  });
}

function connectClient(token) {
  return new Promise((resolve, reject) => {
    const client = ioClient(baseUrl, {
      auth: { token },
      transports: ['websocket'],
      forceNew: true,
    });
    const timer = setTimeout(() => {
      client.disconnect();
      reject(new Error('Timed out connecting socket client'));
    }, 4000);

    client.once('connect', () => {
      clearTimeout(timer);
      resolve(client);
    });
    client.once('connect_error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

beforeAll(async () => {
  fs.mkdirSync(path.dirname(path.resolve(TEST_DB_PATH)), { recursive: true });
  ({ default: db } = await import('../src/config/db.js'));
  ({ default: app } = await import('../src/app.js'));
  const { initSocket } = await import('../src/realtime/io.js');

  await db.migrate.latest({ directory: './migrations' });

  httpServer = http.createServer(app);
  ioServer = initSocket(httpServer);
  await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const addr = httpServer.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

afterAll(async () => {
  if (ioServer) {
    await new Promise((resolve) => ioServer.close(resolve));
  }
  if (httpServer && httpServer.listening) {
    await new Promise((resolve) => httpServer.close(resolve));
  }
  if (db) {
    await db.destroy();
  }
  if (fs.existsSync(TEST_DB_PATH)) {
    fs.unlinkSync(TEST_DB_PATH);
  }
});

describe('Realtime Socket.IO updates', () => {
  it('rejects unauthenticated socket connections', async () => {
    await expect(connectClient('')).rejects.toThrow(/Authentication required/i);
  });

  it('delivers live join-request, approval, discussion, and notification-sync events', async () => {
    const suffix = Date.now();
    const creatorReg = await request(app).post('/api/auth/register').send({
      name: 'Creator Live',
      email: `creator-${suffix}@example.test`,
      password: 'password123',
    });
    expect(creatorReg.status).toBe(201);
    const creatorToken = creatorReg.body.data.token;

    const joinerReg = await request(app).post('/api/auth/register').send({
      name: 'Joiner Live',
      email: `joiner-${suffix}@example.test`,
      password: 'password123',
    });
    expect(joinerReg.status).toBe(201);
    const joinerToken = joinerReg.body.data.token;

    const creatorSocket = await connectClient(creatorToken);
    const joinerSocket = await connectClient(joinerToken);

    try {
      const tripRes = await request(app)
        .post('/api/trips')
        .set('Authorization', `Bearer ${creatorToken}`)
        .send({
          name: 'Realtime Test Trip',
          destination: 'Sylhet',
          startDate: '2026-12-20',
          endDate: '2026-12-22',
          budget: 5000,
          description: 'Testing live updates',
        });
      expect(tripRes.status).toBe(201);
      const trip = tripRes.body.data;
      expect(trip.inviteCode).toBeTruthy();

      // 1. Joiner requests to join via invite code -> Creator receives live notification & trip update
      const creatorNotifPromise = waitForSocketEvent(
        creatorSocket,
        'notification:new',
        (p) => p.category === 'Members' && p.tripId === trip.id
      );
      const creatorTripUpdatePromise = waitForSocketEvent(
        creatorSocket,
        'trip:updated',
        (p) => p.tripId === trip.id && p.module === 'Members'
      );

      const joinRes = await request(app)
        .post('/api/trips/join-request')
        .set('Authorization', `Bearer ${joinerToken}`)
        .send({ inviteCode: trip.inviteCode });
      expect(joinRes.status).toBe(200);
      const requestId = joinRes.body.data.request.id;

      const [creatorNotif, creatorTripUpdate] = await Promise.all([
        creatorNotifPromise,
        creatorTripUpdatePromise,
      ]);
      expect(creatorNotif.tripName).toBe('Realtime Test Trip');
      expect(creatorTripUpdate.module).toBe('Members');

      // 2. Creator approves join request -> Joiner receives live trips:updated and joins trip room
      const joinerTripsUpdatedPromise = waitForSocketEvent(
        joinerSocket,
        'trips:updated',
        (p) => p.tripId === trip.id && p.status === 'approved'
      );

      const approveRes = await request(app)
        .post(`/api/trips/${trip.id}/join-requests/${requestId}/approve`)
        .set('Authorization', `Bearer ${creatorToken}`);
      expect(approveRes.status).toBe(200);
      await joinerTripsUpdatedPromise;

      // 3. Creator posts a discussion message -> Joiner receives live notification & trip:updated
      const joinerDiscNotifPromise = waitForSocketEvent(
        joinerSocket,
        'notification:new',
        (p) => p.category === 'Discussion' && p.tripId === trip.id
      );
      const joinerDiscUpdatePromise = waitForSocketEvent(
        joinerSocket,
        'trip:updated',
        (p) => p.tripId === trip.id && p.module === 'Discussion'
      );

      const postRes = await request(app)
        .post(`/api/trips/${trip.id}/discussion`)
        .set('Authorization', `Bearer ${creatorToken}`)
        .send({ content: 'Hello live world!' });
      expect(postRes.status).toBe(201);

      const [joinerDiscNotif, joinerDiscUpdate] = await Promise.all([
        joinerDiscNotifPromise,
        joinerDiscUpdatePromise,
      ]);
      expect(joinerDiscNotif.message).toContain('Discussion');
      expect(joinerDiscUpdate.module).toBe('Discussion');

      // 4. Joiner marks notifications read -> Joiner receives notification:sync
      const syncPromise = waitForSocketEvent(
        joinerSocket,
        'notification:sync',
        (p) => p.all === true
      );
      const readAllRes = await request(app)
        .patch('/api/notifications/read-all')
        .set('Authorization', `Bearer ${joinerToken}`);
      expect(readAllRes.status).toBe(200);
      await syncPromise;
    } finally {
      creatorSocket.disconnect();
      joinerSocket.disconnect();
    }
  });
});
