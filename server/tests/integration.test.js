import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import request from 'supertest';
import fs from 'node:fs';
import path from 'node:path';

const TEST_DB_PATH = './data/test.sqlite';
const TEST_SEED_PASSWORD = 'test-seed-password';
process.env.DB_FILENAME = TEST_DB_PATH;
process.env.NODE_ENV = 'test';
process.env.SEED_DEMO_PASSWORD = TEST_SEED_PASSWORD;

let app;
let db;

beforeAll(async () => {
  fs.mkdirSync(path.dirname(path.resolve(TEST_DB_PATH)), { recursive: true });
  ({ default: db } = await import('../src/config/db.js'));
  ({ default: app } = await import('../src/app.js'));
  await db.migrate.latest({ directory: './migrations' });
  await db.seed.run({ directory: './seeds' });
});

afterAll(async () => {
  if (db) {
    await db.destroy();
  }
  if (fs.existsSync(TEST_DB_PATH)) {
    fs.unlinkSync(TEST_DB_PATH);
  }
});

describe('TripForge API', () => {
  it('register and login return ISO timestamps', async () => {
    const email = `test-${Date.now()}@example.test`;
    const registered = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email, password: 'secret12' });
    expect(registered.status).toBe(201);
    expect(registered.body.success).toBe(true);
    expect(registered.body.data.token).toBeTruthy();
    expect(typeof registered.body.data.user.createdAt).toBe('string');

    const login = await request(app).post('/api/auth/login').send({ email, password: 'secret12' });
    expect(login.status).toBe(200);
    expect(login.body.data.token).toBeTruthy();
    expect(typeof login.body.data.user.createdAt).toBe('string');
  });

  it('returns 404 (not 401) for unknown unauthenticated API routes', async () => {
    const res = await request(app).get('/api/does-not-exist-route');
    expect(res.status).toBe(404);
  });

  it('returns 403 for a trip the user does not belong to', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'demo-samira@tripforge.test', password: TEST_SEED_PASSWORD });
    const res = await request(app)
      .get('/api/trips/trip-1')
      .set('Authorization', `Bearer ${login.body.data.token}`);
    expect(res.status).toBe(403);
  });

  it('rejects a second poll vote and blocks non-creator from closing another member poll', async () => {
    const creatorLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'demo-tonmoy@tripforge.test', password: TEST_SEED_PASSWORD });
    const second = await request(app)
      .post('/api/trips/trip-1/polls/poll-1/vote')
      .set('Authorization', `Bearer ${creatorLogin.body.data.token}`)
      .send({ optionId: 'opt-2' });
    expect(second.status).toBe(409);

    const memberLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'demo-arafat@tripforge.test', password: TEST_SEED_PASSWORD });
    const closeAttempt = await request(app)
      .patch('/api/trips/trip-1/polls/poll-1/close')
      .set('Authorization', `Bearer ${memberLogin.body.data.token}`);
    expect(closeAttempt.status).toBe(403);
  });

  it('blocks non-creator from changing public share settings', async () => {
    const memberLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'demo-arafat@tripforge.test', password: TEST_SEED_PASSWORD });
    const res = await request(app)
      .patch('/api/trips/trip-1/share')
      .set('Authorization', `Bearer ${memberLogin.body.data.token}`)
      .send({ isPublic: true });
    expect(res.status).toBe(403);
  });

  it('handles empty PATCH payloads and participant-only expense updates without 500', async () => {
    const creatorLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'demo1@tripforge.test', password: TEST_SEED_PASSWORD });
    const token = creatorLogin.body.data.token;

    const emptyProfile = await request(app)
      .patch('/api/auth/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({});
    expect(emptyProfile.status).toBe(200);

    const participantPatch = await request(app)
      .patch('/api/trips/trip-1/expenses/exp-1')
      .set('Authorization', `Bearer ${token}`)
      .send({ participantIds: ['user-1', 'user-2', 'user-2'] });
    expect(participantPatch.status).toBe(200);
    expect(participantPatch.body.data.participantIds).toEqual(['user-1', 'user-2']);

    const outsiderPayer = await request(app)
      .post('/api/trips/trip-1/expenses')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Outsider coffee',
        amount: 100,
        payerId: 'user-5',
        participantIds: ['user-1'],
      });
    expect(outsiderPayer.status).toBe(400);
  });

  it('persists idea review status (rejected/accepted) and returns ISO joinedAt for members', async () => {
    const creatorLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'demo1@tripforge.test', password: TEST_SEED_PASSWORD });
    const token = creatorLogin.body.data.token;

    const membersRes = await request(app)
      .get('/api/trips/trip-1/members')
      .set('Authorization', `Bearer ${token}`);
    expect(membersRes.status).toBe(200);
    expect(typeof membersRes.body.data[0].joinedAt).toBe('string');

    const statusRes = await request(app)
      .patch('/api/trips/trip-1/ideas/idea-1/status')
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'rejected' });
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.data.status).toBe('rejected');

    const ideasRes = await request(app)
      .get('/api/trips/trip-1/ideas')
      .set('Authorization', `Bearer ${token}`);
    expect(ideasRes.status).toBe(200);
    const updated = ideasRes.body.data.find((i) => i.id === 'idea-1');
    expect(updated.status).toBe('rejected');
  });

  it('validates trip dates, packing null assignee, and template clone payloads', async () => {
    const creatorLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'demo1@tripforge.test', password: TEST_SEED_PASSWORD });
    const token = creatorLogin.body.data.token;

    const invalidDateTrip = await request(app)
      .post('/api/trips')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Bad date',
        destination: 'Dhaka',
        startDate: '2026-99-99',
        endDate: '2026-99-99',
      });
    expect(invalidDateTrip.status).toBe(400);

    const tooLongTrip = await request(app)
      .post('/api/trips')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Too long',
        destination: 'Dhaka',
        startDate: '2026-01-01',
        endDate: '2027-01-01',
      });
    expect(tooLongTrip.status).toBe(400);

    const badClone = await request(app)
      .post('/api/templates/tpl-coxs-bazar/clone')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 123, startDate: '2026-99-99' });
    expect(badClone.status).toBe(400);

    const unassignPack = await request(app)
      .patch('/api/trips/trip-1/packing/pack-1')
      .set('Authorization', `Bearer ${token}`)
      .send({ assigneeId: null });
    expect(unassignPack.status).toBe(200);
    expect(unassignPack.body.data.assigneeId).toBe('');
  });

  it('lists discussions with batched author/reply details and identical response shape', async () => {
    const creatorLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'demo1@tripforge.test', password: TEST_SEED_PASSWORD });
    const token = creatorLogin.body.data.token;

    const listRes = await request(app)
      .get('/api/trips/trip-1/discussion')
      .set('Authorization', `Bearer ${token}`);
    expect(listRes.status).toBe(200);
    expect(Array.isArray(listRes.body.data)).toBe(true);
    expect(listRes.body.data.length).toBeGreaterThan(0);

    const firstPost = listRes.body.data[0];
    expect(firstPost).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        authorId: expect.any(String),
        authorName: expect.any(String),
        authorRole: expect.any(String),
        content: expect.any(String),
        createdAt: expect.any(String),
        replies: expect.any(Array),
      })
    );

    const postWithReplies = listRes.body.data.find((p) => p.replies.length > 0);
    if (postWithReplies) {
      expect(postWithReplies.replies[0]).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          authorId: expect.any(String),
          authorName: expect.any(String),
          authorRole: expect.any(String),
          content: expect.any(String),
          createdAt: expect.any(String),
        })
      );
    }
  });

  it('lists expenses with batched payer and participant details and identical response shape', async () => {
    const creatorLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'demo1@tripforge.test', password: TEST_SEED_PASSWORD });
    const token = creatorLogin.body.data.token;

    const listRes = await request(app)
      .get('/api/trips/trip-1/expenses')
      .set('Authorization', `Bearer ${token}`);
    expect(listRes.status).toBe(200);
    expect(Array.isArray(listRes.body.data)).toBe(true);
    expect(listRes.body.data.length).toBeGreaterThan(0);

    const firstExpense = listRes.body.data[0];
    expect(firstExpense).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        title: expect.any(String),
        amount: expect.any(Number),
        payerId: expect.any(String),
        payerName: expect.any(String),
        participantIds: expect.any(Array),
        date: expect.any(String),
      })
    );
  });
});
