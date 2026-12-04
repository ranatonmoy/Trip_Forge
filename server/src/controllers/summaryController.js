import db from '../config/db.js';
import ApiError from '../utils/apiError.js';
import { calculateExpenseSummary } from '../utils/expenseCalculator.js';
import { paiseToBd } from '../utils/money.js';
import { toIsoTimestamp } from '../utils/dates.js';
import { ok } from '../utils/response.js';
import { list as listItinerary } from '../services/itineraryService.js';
import { shapePoll } from './pollController.js';

export async function listUpdates(req, res) {
  const rows = await db('trip_updates')
    .where({ trip_id: req.params.tripId })
    .orderBy('created_at', 'desc');
  return ok(
    res,
    rows.map((x) => ({
      id: x.id,
      text: x.text,
      createdAt: toIsoTimestamp(x.created_at),
    }))
  );
}

export async function getSummary(req, res) {
  const tripId = req.params.tripId;
  const trip = await db('trips').where({ id: tripId }).first();
  if (!trip) throw new ApiError(404, 'Trip not found.', 'NOT_FOUND');

  const memberRows = (
    await db('trip_members')
      .join('users', 'users.id', 'trip_members.user_id')
      .where({ 'trip_members.trip_id': tripId, 'trip_members.status': 'approved' })
      .orderBy('trip_members.joined_at', 'asc')
      .select('users.id', 'users.name', 'users.email', 'trip_members.role', 'trip_members.joined_at')
  ).map((m) => ({
    id: m.id,
    name: m.name,
    email: m.email,
    role: m.role,
    joinedAt: toIsoTimestamp(m.joined_at),
  }));

  const itinerary = await listItinerary(tripId);

  const acceptedIdeaRows = await db('suggestions')
    .where({ trip_id: tripId })
    .andWhere((qb) => {
      qb.where({ added_to_itinerary: true })
        .orWhere({ status: true })
        .orWhere({ review_status: 'accepted' });
    })
    .orderBy('created_at', 'desc');

  const acceptedIdeas = acceptedIdeaRows.map((x) => ({
    id: x.id,
    title: x.title,
    location: x.location,
    estimatedCost: paiseToBd(x.estimated_cost_paise),
    notes: x.notes,
    status: x.review_status || (x.status ? 'accepted' : 'pending'),
    addedToItinerary: Boolean(x.added_to_itinerary),
  }));

  const pollRows = await db('polls')
    .where({ trip_id: tripId, status: 'closed' })
    .orderBy('created_at', 'desc');
  const closedPolls = await Promise.all(pollRows.map(shapePoll));

  const expenseRows = await db('expenses')
    .where({ trip_id: tripId })
    .orderBy([
      { column: 'date', order: 'desc' },
      { column: 'id', order: 'desc' },
    ]);

  const expenses = [];
  const referencedUserIds = new Set(memberRows.map((m) => m.id));
  for (const x of expenseRows) {
    referencedUserIds.add(x.payer_id);
    const participants = await db('expense_participants')
      .where({ expense_id: x.id })
      .orderBy('user_id', 'asc');
    for (const p of participants) referencedUserIds.add(p.user_id);
    expenses.push({
      id: x.id,
      title: x.title,
      amount: paiseToBd(x.amount_paise),
      payerId: x.payer_id,
      payerName: '',
      participantIds: participants.map((p) => p.user_id),
      date: x.date,
      amountCents: x.amount_paise,
    });
  }

  const knownUserRows =
    referencedUserIds.size > 0
      ? await db('users').whereIn('id', [...referencedUserIds]).select('id', 'name')
      : [];
  const knownUserNames = Object.fromEntries(knownUserRows.map((u) => [u.id, u.name]));
  for (const exp of expenses) {
    exp.payerName = knownUserNames[exp.payerId] || 'Former member';
  }

  const packingRows = await db('packing_items')
    .where({ trip_id: tripId })
    .orderBy('id', 'asc');
  const packing = [];
  for (const x of packingRows) {
    const assignee = x.assignee_id ? await db('users').where({ id: x.assignee_id }).first() : null;
    packing.push({
      id: x.id,
      title: x.title,
      assigneeId: x.assignee_id || '',
      assigneeName: assignee?.name || 'Unassigned',
      packed: Boolean(x.packed),
    });
  }

  const summaryMembers = memberRows.map((m) => ({ id: m.id, name: m.name }));
  const balances = calculateExpenseSummary(expenses, summaryMembers, knownUserNames);

  return ok(res, {
    trip: {
      id: trip.id,
      name: trip.name,
      destination: trip.destination,
      startDate: trip.start_date,
      endDate: trip.end_date,
      budget: paiseToBd(trip.budget_paise),
      description: trip.description,
      inviteCode: trip.invite_code,
      createdBy: trip.created_by,
      createdAt: toIsoTimestamp(trip.created_at),
      isPublic: Boolean(trip.is_public),
      shareToken: trip.share_token || null,
      coordinates:
        trip.latitude != null && trip.longitude != null
          ? { lat: Number(trip.latitude), lng: Number(trip.longitude) }
          : null,
    },
    members: memberRows,
    itinerary,
    acceptedIdeas,
    closedPolls,
    expenses,
    balances,
    packing,
  });
}
