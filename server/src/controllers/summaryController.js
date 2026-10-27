import db from '../config/db.js';
import { calculateExpenseSummary } from '../utils/expenseCalculator.js';
import { paiseToBd } from '../utils/money.js';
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
      createdAt: x.created_at,
    }))
  );
}

export async function getSummary(req, res) {
  const tripId = req.params.tripId;
  const trip = await db('trips').where({ id: tripId }).first();

  const memberRows = (
    await db('trip_members')
      .join('users', 'users.id', 'trip_members.user_id')
      .where({ 'trip_members.trip_id': tripId, 'trip_members.status': 'approved' })
      .select('users.id', 'users.name', 'users.email', 'trip_members.role', 'trip_members.joined_at')
  ).map((m) => ({
    id: m.id,
    name: m.name,
    email: m.email,
    role: m.role,
    joinedAt: m.joined_at,
  }));

  const itinerary = await listItinerary(tripId);

  const acceptedIdeas = (
    await db('suggestions').where({ trip_id: tripId, added_to_itinerary: true })
  ).map((x) => ({
    id: x.id,
    title: x.title,
    location: x.location,
    estimatedCost: paiseToBd(x.estimated_cost_paise),
    notes: x.notes,
    addedToItinerary: true,
  }));

  const pollRows = await db('polls').where({ trip_id: tripId, status: 'closed' });
  const closedPolls = await Promise.all(pollRows.map(shapePoll));

  const expenseRows = await db('expenses').where({ trip_id: tripId });
  const expenses = [];
  for (const x of expenseRows) {
    const payer = await db('users').where({ id: x.payer_id }).first();
    const participants = await db('expense_participants').where({ expense_id: x.id });
    expenses.push({
      id: x.id,
      title: x.title,
      amount: paiseToBd(x.amount_paise),
      payerId: x.payer_id,
      payerName: payer?.name || 'Trip Member',
      participantIds: participants.map((p) => p.user_id),
      date: x.date,
      amountCents: x.amount_paise,
    });
  }

  const packingRows = await db('packing_items').where({ trip_id: tripId });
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
  const balances = calculateExpenseSummary(expenses, summaryMembers);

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
      createdAt: trip.created_at,
      coordinates:
        trip.latitude != null ? { lat: Number(trip.latitude), lng: Number(trip.longitude) } : null,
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
