import app from './app.js';
import { bootstrapDatabase } from './config/bootstrap.js';
import { env } from './config/env.js';

async function start() {
  await bootstrapDatabase();
  app.listen(env.port, () => {
    console.log(`TripForge server listening on http://localhost:${env.port}/api`);
  });
}

start().catch((err) => {
  console.error('Failed to start TripForge server:', err);
  process.exit(1);
});
