import { z } from 'zod';
import db, { withTransaction } from '../config/db.js';
import ApiError from '../utils/apiError.js';
import { newId } from '../utils/ids.js';
import { generateUniqueInviteCode } from '../utils/inviteCode.js';
import { emitToTrip, emitToUser, joinUserSocketsToTrip } from '../realtime/io.js';
import { bdToPaise, paiseToBd } from '../utils/money.js';
import {
  MAX_MONEY_BDT,
  MAX_TRIP_DAYS,
  diffDaysInclusive,
  isValidIsoDate,
  toIsoTimestamp,
} from '../utils/dates.js';

const isoDateSchema = z
  .string()
  .refine(isValidIsoDate, { message: 'Date must be a valid YYYY-MM-DD calendar date.' });

export const tripSchema = z.object({
  name: z.string().trim().min(1).max(200),
  destination: z.string().trim().min(1).max(255),
  startDate: isoDateSchema,
  endDate: isoDateSchema,
  budget: z.coerce.number().nonnegative().max(MAX_MONEY_BDT).optional().default(0),
  description: z.string().max(5000).optional().default(''),
});

export function safeTrip(row) {
  return {
    id: row.id,
    name: row.name,
    destination: row.destination,
    startDate: row.start_date,
    endDate: row.end_date,
    budget: paiseToBd(row.budget_paise),
    description: row.description,
    inviteCode: row.invite_code,
    createdBy: row.created_by,
    createdAt: toIsoTimestamp(row.created_at),
    isPublic: Boolean(row.is_public),
    shareToken: row.share_token || null,
    coordinates:
      row.latitude != null && row.longitude != null
        ? { lat: Number(row.latitude), lng: Number(row.longitude) }
        : null,
  };
}

export async function enrichTrip(tripId, userId) {
  const trip = await db('trips').where({ id: tripId }).first();
  if (!trip) throw new ApiError(404, 'Trip not found.', 'NOT_FOUND');
  const memberRows = await db('trip_members')
    .join('users', 'users.id', 'trip_members.user_id')
    .where({ 'trip_members.trip_id': tripId, 'trip_members.status': 'approved' })
    .orderBy('trip_members.joined_at', 'asc')
    .select('users.id', 'users.name', 'users.email', 'trip_members.role', 'trip_members.joined_at');
  const membership = memberRows.find((m) => m.id === userId);
  if (!membership) {
    throw new ApiError(403, 'You do not have access to this private trip workspace.', 'FORBIDDEN');
  }
  const expenses = await db('expenses').where({ trip_id: tripId }).sum({ total: 'amount_paise' }).first();
  const itineraryCount = await db('activities').where({ trip_id: tripId }).count({ count: '*' }).first();
  const pendingCount = await db('join_requests')
    .where({ trip_id: tripId, status: 'pending' })
    .count({ count: '*' })
    .first();
  return {
    ...safeTrip(trip),
    memberCount: memberRows.length,
    membersPreview: memberRows.slice(0, 4).map((m) => ({ id: m.id, name: m.name })),
    activityCount: Number(itineraryCount.count || 0),
    totalSpent: paiseToBd(expenses.total || 0),
    userRole: membership.role,
    pendingRequestsCount: Number(pendingCount.count || 0),
  };
}

function validateDateRange(startDate, endDate) {
  if (endDate < startDate) {
    throw new ApiError(400, 'End date must be on or after start date.', 'VALIDATION_ERROR');
  }
  const days = diffDaysInclusive(startDate, endDate);
  if (!Number.isFinite(days) || days < 1) {
    throw new ApiError(400, 'Invalid trip date range.', 'VALIDATION_ERROR');
  }
  if (days > MAX_TRIP_DAYS) {
    throw new ApiError(
      400,
      `Trips can span at most ${MAX_TRIP_DAYS} days.`,
      'VALIDATION_ERROR'
    );
  }
  return days;
}

export async function createTrip(input, user) {
  const days = validateDateRange(input.startDate, input.endDate);
  const id = newId('trip');
  const now = new Date();
  await withTransaction(async (trx) => {
    const inviteCode = await generateUniqueInviteCode(input.destination, trx);
    await trx('trips').insert({
      id,
      name: input.name,
      destination: input.destination,
      start_date: input.startDate,
      end_date: input.endDate,
      budget_paise: bdToPaise(input.budget),
      description: input.description,
      invite_code: inviteCode,
      created_by: user.id,
      created_at: now,
    });
    await trx('trip_members').insert({
      trip_id: id,
      user_id: user.id,
      role: 'Trip Creator',
      status: 'approved',
      joined_at: now,
    });
    const dayRows = [];
    for (let day = 1; day <= days; day += 1) {
      dayRows.push({ id: newId('day'), trip_id: id, day_number: day, created_at: now });
    }
    if (dayRows.length > 0) {
      await trx('itinerary_days').insert(dayRows);
    }
  });
  joinUserSocketsToTrip(user.id, id);
  emitToUser(user.id, 'trips:updated', { tripId: id });
  return enrichTrip(id, user.id);
}

export async function listTrips(userId) {
  const rows = await db('trips')
    .join('trip_members', 'trip_members.trip_id', 'trips.id')
    .where({ 'trip_members.user_id': userId, 'trip_members.status': 'approved' })
    .orderBy('trips.created_at', 'desc')
    .select('trips.*');
  return Promise.all(rows.map((r) => enrichTrip(r.id, userId)));
}

export async function updateTrip(tripId, input) {
  const current = await db('trips').where({ id: tripId }).first();
  if (!current) throw new ApiError(404, 'Trip not found.', 'NOT_FOUND');

  const start = input.startDate ?? current.start_date;
  const end = input.endDate ?? current.end_date;
  const days = validateDateRange(start, end);

  const destinationChanged =
    input.destination !== undefined &&
    input.destination.trim().toLowerCase() !== String(current.destination || '').trim().toLowerCase();

  const patch = {
    ...(input.name !== undefined ? { name: input.name } : {}),
    ...(input.destination !== undefined ? { destination: input.destination } : {}),
    ...(destinationChanged ? { latitude: null, longitude: null } : {}),
    ...(input.startDate !== undefined ? { start_date: input.startDate } : {}),
    ...(input.endDate !== undefined ? { end_date: input.endDate } : {}),
    ...(input.budget !== undefined ? { budget_paise: bdToPaise(input.budget) } : {}),
    ...(input.description !== undefined ? { description: input.description } : {}),
  };

  await withTransaction(async (trx) => {
    if (Object.keys(patch).length > 0) {
      await trx('trips').where({ id: tripId }).update(patch);
    }
    if (input.startDate !== undefined || input.endDate !== undefined) {
      const now = new Date();
      for (let day = 1; day <= days; day += 1) {
        await trx('itinerary_days')
          .insert({ id: newId('day'), trip_id: tripId, day_number: day, created_at: now })
          .onConflict(['trip_id', 'day_number'])
          .ignore();
      }
    }
  });

  emitToTrip(tripId, 'trip:updated', { tripId, module: 'Overview' });
  emitToTrip(tripId, 'trips:updated', { tripId });
  return enrichTrip(tripId, current.created_by);
}
