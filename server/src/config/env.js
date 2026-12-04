import 'dotenv/config';

const rawCorsOrigins =
  process.env.CORS_ORIGIN || process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const corsOrigins = rawCorsOrigins
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const isProduction = process.env.NODE_ENV === 'production';
const jwtSecret = process.env.JWT_SECRET || 'development-only-change-me';

if (isProduction && (!process.env.JWT_SECRET || jwtSecret === 'development-only-change-me')) {
  throw new Error('JWT_SECRET environment variable must be set to a strong secret in production.');
}

export const env = {
  isProduction,
  seedOnBoot: process.env.SEED_ON_BOOT === 'true',
  port: Number(process.env.PORT || 5000),
  corsOrigins,
  clientOrigin: corsOrigins[0] || 'http://localhost:5173',
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  databaseUrl: process.env.DATABASE_URL || '',
  dbFilename: process.env.DB_FILENAME || './data/tripforge.sqlite',
};
