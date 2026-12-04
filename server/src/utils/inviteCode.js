import crypto from 'node:crypto';
import db from '../config/db.js';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomToken(length = 6) {
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return out;
}

export function generateInviteCode(destination) {
  const slug =
    (destination || 'TRIP').replace(/[^a-zA-Z]/g, '').slice(0, 5).toUpperCase() || 'PLAN';
  return `TF-${slug}-${randomToken(6)}`;
}

export async function generateUniqueInviteCode(destination, queryBuilder = db, maxAttempts = 10) {
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const candidate = generateInviteCode(destination);
    const existing = await queryBuilder('trips').where({ invite_code: candidate }).first();
    if (!existing) return candidate;
  }
  return `TF-${randomToken(10)}`;
}
