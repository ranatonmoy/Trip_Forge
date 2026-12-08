import db from '../config/db.js';
import ApiError from '../utils/apiError.js';
import { newId } from '../utils/ids.js';
import { bdToPaise, paiseToBd } from '../utils/money.js';
import { toIsoTimestamp } from '../utils/dates.js';
import { notify } from '../utils/notify.js';
import { emitToTrip } from '../realtime/io.js';
import { ok } from '../utils/response.js';

async function shapeIdea(row) {
  const author = await db('users').where({ id: row.author_id }).first();
  const votes = await db('suggestion_votes').where({ suggestion_id: row.id });
  const reviewStatus = row.review_status || (row.status ? 'accepted' : 'pending');
  return {
    id: row.id,
    title: row.title,
    location: row.location,
    estimatedCost: paiseToBd(row.estimated_cost_paise),
    notes: row.notes,
    authorId: row.author_id,
    authorName: author?.name || 'Trip Member',
    votes: Object.fromEntries(votes.map((v) => [v.user_id, v.value])),
    status: reviewStatus,
    addedToItinerary: Boolean(row.added_to_itinerary),
    createdAt: toIsoTimestamp(row.created_at),
  };
}

export async function list(req, res) {
  const rows = await db('suggestions')
    .where({ trip_id: req.params.tripId })
    .orderBy('created_at', 'desc');
  return ok(res, await Promise.all(rows.map(shapeIdea)));
}

export async function create(req, res) {
  const row = {
    id: newId('idea'),
    trip_id: req.params.tripId,
    title: req.validated.title,
    location: req.validated.location,
    estimated_cost_paise: bdToPaise(req.validated.estimatedCost),
    notes: req.validated.notes,
    author_id: req.user.id,
    status: false,
    review_status: 'pending',
    added_to_itinerary: false,
    created_at: new Date(),
  };
  await db('suggestions').insert(row);
  await db('suggestion_votes').insert({
    suggestion_id: row.id,
    user_id: req.user.id,
    value: 1,
  });
  await notify({
    tripId: req.params.tripId,
    actorId: req.user.id,
    type: 'Idea',
    message: `${req.user.name} suggested "${req.validated.title}"`,
    linkSuffix: 'ideas',
  });
  return ok(res, await shapeIdea(row), 201);
}

export async function vote(req, res) {
  const idea = await db('suggestions')
    .where({ trip_id: req.params.tripId, id: req.params.ideaId })
    .first();
  if (!idea) throw new ApiError(404, 'Idea not found.', 'NOT_FOUND');

  const current = await db('suggestion_votes')
    .where({ suggestion_id: idea.id, user_id: req.user.id })
    .first();

  if (current && current.value === req.validated.value) {
    await db('suggestion_votes')
      .where({ suggestion_id: idea.id, user_id: req.user.id })
      .delete();
  } else {
    await db('suggestion_votes')
      .insert({ suggestion_id: idea.id, user_id: req.user.id, value: req.validated.value })
      .onConflict(['suggestion_id', 'user_id'])
      .merge({ value: req.validated.value });
  }

  emitToTrip(req.params.tripId, 'trip:updated', { tripId: req.params.tripId, module: 'Ideas' });
  return ok(res, await shapeIdea(idea));
}

export async function markAdded(req, res) {
  const idea = await db('suggestions')
    .where({ trip_id: req.params.tripId, id: req.params.ideaId })
    .first();
  if (!idea) throw new ApiError(404, 'Idea not found.', 'NOT_FOUND');

  await db('suggestions')
    .where({ id: idea.id })
    .update({ added_to_itinerary: true, status: true, review_status: 'accepted' });
  idea.added_to_itinerary = true;
  idea.status = true;
  idea.review_status = 'accepted';
  emitToTrip(req.params.tripId, 'trip:updated', { tripId: req.params.tripId, module: 'Ideas' });
  return ok(res, await shapeIdea(idea));
}

export async function updateStatus(req, res) {
  const idea = await db('suggestions')
    .where({ trip_id: req.params.tripId, id: req.params.ideaId })
    .first();
  if (!idea) throw new ApiError(404, 'Idea not found.', 'NOT_FOUND');

  const nextStatus = req.validated.status;
  await db('suggestions')
    .where({ id: idea.id })
    .update({
      status: nextStatus === 'accepted',
      review_status: nextStatus,
    });

  idea.status = nextStatus === 'accepted';
  idea.review_status = nextStatus;
  emitToTrip(req.params.tripId, 'trip:updated', { tripId: req.params.tripId, module: 'Ideas' });
  return ok(res, await shapeIdea(idea));
}
