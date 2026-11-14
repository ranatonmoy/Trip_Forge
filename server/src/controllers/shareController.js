import crypto from 'node:crypto';
import db from '../config/db.js';
import ApiError from '../utils/apiError.js';
import { paiseToBd } from '../utils/money.js';
import { notify } from '../utils/notify.js';
import { ok } from '../utils/response.js';
import { list as listItinerary } from '../services/itineraryService.js';
import { fetchWeatherForDestination } from '../services/weatherService.js';

function generateShareToken() {
  return crypto.randomBytes(16).toString('hex');
}

export async function updateShareSettings(req, res) {
  const tripId = req.params.tripId;
  const trip = await db('trips').where({ id: tripId }).first();
  if (!trip) throw new ApiError(404, 'Trip not found.', 'NOT_FOUND');

  const nextIsPublic =
    req.validated.isPublic !== undefined ? Boolean(req.validated.isPublic) : Boolean(trip.is_public);
  let nextToken = trip.share_token || null;

  if (req.validated.regenerate || (nextIsPublic && !nextToken)) {
    nextToken = generateShareToken();
  }

  await db('trips')
    .where({ id: tripId })
    .update({
      is_public: nextIsPublic,
      share_token: nextToken,
    });

  await notify({
    tripId,
    actorId: req.user.id,
    type: 'Trip',
    message: nextIsPublic
      ? `${req.user.name} enabled public read-only sharing`
      : `${req.user.name} disabled public read-only sharing`,
    linkSuffix: 'overview',
  });

  return ok(res, {
    tripId,
    isPublic: nextIsPublic,
    shareToken: nextToken,
  });
}

export async function getPublicSharedTrip(req, res) {
  const token = String(req.params.token || '').trim();
  if (!token) {
    throw new ApiError(404, 'Shared trip not found.', 'NOT_FOUND');
  }

  const trip = await db('trips')
    .where({ share_token: token, is_public: true })
    .first();

  if (!trip) {
    throw new ApiError(404, 'Shared trip not found or sharing is disabled.', 'NOT_FOUND');
  }

  const [itinerary, memberRows, expenseTotalRow, packingRows, weather] = await Promise.all([
    listItinerary(trip.id),
    db('trip_members')
      .join('users', 'users.id', 'trip_members.user_id')
      .where({ 'trip_members.trip_id': trip.id, 'trip_members.status': 'approved' })
      .select('users.name', 'trip_members.role'),
    db('expenses').where({ trip_id: trip.id }).sum({ total: 'amount_paise' }).first(),
    db('packing_items').where({ trip_id: trip.id }).select('title', 'packed'),
    fetchWeatherForDestination({
      destination: trip.destination,
      latitude: trip.latitude,
      longitude: trip.longitude,
    }),
  ]);

  const totalPlannedCost = itinerary.reduce((sum, item) => sum + Number(item.cost || 0), 0);
  const totalTrackedSpent = paiseToBd(expenseTotalRow?.total || 0);
  const packingPacked = packingRows.filter((item) => Boolean(item.packed)).length;

  return ok(res, {
    trip: {
      id: trip.id,
      name: trip.name,
      destination: trip.destination,
      startDate: trip.start_date,
      endDate: trip.end_date,
      budget: paiseToBd(trip.budget_paise),
      description: trip.description,
      memberCount: memberRows.length,
    },
    itinerary,
    summary: {
      activityCount: itinerary.length,
      totalPlannedCost,
      totalTrackedSpent,
      packingTotal: packingRows.length,
      packingPacked,
      members: memberRows.map((m) => ({ name: m.name, role: m.role })),
    },
    weather,
  });
}
