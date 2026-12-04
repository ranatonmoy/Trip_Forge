import { z } from 'zod';
import { users } from '../models/baseModel.js';
import { hashPassword, comparePassword } from '../utils/hash.js';
import { signToken } from '../utils/jwt.js';
import { newId } from '../utils/ids.js';
import { isUniqueConstraintError, toIsoTimestamp } from '../utils/dates.js';
import ApiError from '../utils/apiError.js';

export const registerSchema = z.object({
  name: z.string().trim().min(1).max(150),
  email: z.string().trim().email().max(255),
  password: z.string().min(6).max(200),
  phone: z.string().max(50).optional().default(''),
  university: z.string().max(255).optional().default(''),
  department: z.string().max(255).optional().default(''),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1).max(200),
});

export const profileSchema = z.object({
  name: z.string().trim().min(1).max(150).optional(),
  phone: z.string().max(50).optional(),
  bio: z.string().max(2000).optional(),
  university: z.string().max(255).optional(),
  department: z.string().max(255).optional(),
});

export function safeUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone || '',
    bio: row.bio || '',
    university: row.university || '',
    department: row.department || '',
    createdAt: toIsoTimestamp(row.created_at),
  };
}

export async function register(input) {
  const exists = await users.findByEmail(input.email);
  if (exists) throw new ApiError(409, 'An account with this email address already exists.', 'CONFLICT');
  const row = {
    id: newId('user'),
    name: input.name,
    email: input.email.toLowerCase(),
    password_hash: await hashPassword(input.password),
    phone: input.phone,
    bio: 'Ready to plan the next group trip.',
    university: input.university,
    department: input.department,
    created_at: new Date(),
  };
  try {
    await users.insert(row);
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      throw new ApiError(409, 'An account with this email address already exists.', 'CONFLICT');
    }
    throw err;
  }
  return { user: safeUser(row), token: signToken(row.id) };
}

export async function login(input) {
  const row = await users.findByEmail(input.email);
  if (!row || !(await comparePassword(input.password, row.password_hash))) {
    throw new ApiError(401, 'Invalid email or password.', 'UNAUTHORIZED');
  }
  return { user: safeUser(row), token: signToken(row.id) };
}

export async function updateProfile(userId, input) {
  const patch = {
    ...(input.name !== undefined ? { name: input.name } : {}),
    ...(input.phone !== undefined ? { phone: input.phone } : {}),
    ...(input.bio !== undefined ? { bio: input.bio } : {}),
    ...(input.university !== undefined ? { university: input.university } : {}),
    ...(input.department !== undefined ? { department: input.department } : {}),
  };
  if (Object.keys(patch).length > 0) {
    await users.update(userId, patch);
  }
  return safeUser(await users.findById(userId));
}
