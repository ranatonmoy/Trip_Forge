import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';

const usePostgres = Boolean(process.env.DATABASE_URL || process.env.DB_CLIENT === 'pg');

function resolvePgSsl() {
  if (process.env.DB_SSL === 'true') return { rejectUnauthorized: false };
  if (process.env.DB_SSL === 'false') return false;
  const url = process.env.DATABASE_URL || '';
  if (url.includes('.render.com') || url.includes('sslmode=require')) {
    return { rejectUnauthorized: false };
  }
  return false;
}

const baseConfig = {
  migrations: { directory: './migrations', tableName: 'knex_migrations' },
  seeds: { directory: './seeds' },
};

export default usePostgres
  ? {
      ...baseConfig,
      client: 'pg',
      connection: process.env.DATABASE_URL
        ? {
            connectionString: process.env.DATABASE_URL,
            ssl: resolvePgSsl(),
          }
        : {
            host: process.env.DB_HOST,
            port: Number(process.env.DB_PORT || 5432),
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            ssl: resolvePgSsl(),
          },
      pool: { min: 2, max: 10 },
    }
  : (() => {
      const filename = process.env.DB_FILENAME || './data/tripforge.sqlite';
      if (filename !== ':memory:') {
        fs.mkdirSync(path.dirname(path.resolve(filename)), { recursive: true });
      }
      return {
        ...baseConfig,
        client: 'better-sqlite3',
        connection: { filename },
        useNullAsDefault: true,
        pool: {
          afterCreate: (conn, done) => {
            conn.pragma('foreign_keys = ON');
            done(null, conn);
          },
        },
      };
    })();
