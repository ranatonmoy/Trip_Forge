import fs from 'node:fs';
import path from 'node:path';
import db from './db.js';
import { env } from './env.js';

export async function bootstrapDatabase() {
  if (db.client.config.client === 'better-sqlite3') {
    const dbDir = path.dirname(path.resolve(env.dbFilename));
    fs.mkdirSync(dbDir, { recursive: true });
  }

  await db.migrate.latest();

  const row = await db('users').count({ count: '*' }).first();
  const userCount = Number(row?.count || 0);
  if (userCount === 0 && (!env.isProduction || env.seedOnBoot)) {
    await db.seed.run();
    console.log('TripForge database bootstrapped with initial seed data.');
  }
}
