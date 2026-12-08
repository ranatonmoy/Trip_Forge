import http from 'node:http';
import app from './app.js';
import { bootstrapDatabase } from './config/bootstrap.js';
import { env } from './config/env.js';
import { initSocket } from './realtime/io.js';

async function start() {
  await bootstrapDatabase();
  const server = http.createServer(app);
  initSocket(server);
  server.listen(env.port, () => {
    console.log(`TripForge server listening on http://localhost:${env.port}/api`);
  });
}

start().catch((err) => {
  console.error('Failed to start TripForge server:', err);
  process.exit(1);
});
