import db, { withTransaction } from '../config/db.js';
import ApiError from '../utils/apiError.js';
import { newId } from '../utils/ids.js';
import { isUniqueConstraintError, toIsoTimestamp } from '../utils/dates.js';
import { notify } from '../utils/notify.js';
import { emitToTrip } from '../realtime/io.js';
import { ok } from '../utils/response.js';

export async function shapePoll(poll) {
  const creator = await db('users').where({ id: poll.created_by }).first();
  const opts = await db('poll_options').where({ poll_id: poll.id }).orderBy('id', 'asc');
  const options = [];
  for (const opt of opts) {
    const votes = await db('poll_votes').where({ option_id: opt.id }).select('user_id');
    options.push({
      id: opt.id,
      text: opt.text,
      voterIds: votes.map((v) => v.user_id),
    });
  }
  return {
    id: poll.id,
    question: poll.question,
    createdBy: poll.created_by,
    createdByName: creator?.name || 'Trip Member',
    status: poll.status,
    createdAt: toIsoTimestamp(poll.created_at),
    options,
  };
}

export async function list(req, res) {
  const polls = await db('polls')
    .where({ trip_id: req.params.tripId })
    .orderBy('created_at', 'desc');
  return ok(res, await Promise.all(polls.map(shapePoll)));
}

export async function create(req, res) {
  const clean = [...new Set(req.validated.options.map((x) => x.trim()).filter(Boolean))];
  if (clean.length < 2) {
    throw new ApiError(400, 'Please provide at least two poll options.', 'VALIDATION_ERROR');
  }

  const poll = {
    id: newId('poll'),
    trip_id: req.params.tripId,
    question: req.validated.question,
    created_by: req.user.id,
    status: 'open',
    created_at: new Date(),
  };

  await withTransaction(async (trx) => {
    await trx('polls').insert(poll);
    await trx('poll_options').insert(
      clean.map((text) => ({ id: newId('opt'), poll_id: poll.id, text }))
    );
  });

  await notify({
    tripId: req.params.tripId,
    actorId: req.user.id,
    type: 'Poll',
    message: `New poll open: "${poll.question}"`,
    linkSuffix: 'polls',
  });

  return ok(res, await shapePoll(poll), 201);
}

export async function vote(req, res) {
  let poll;
  try {
    await withTransaction(async (trx) => {
      poll = await trx('polls')
        .where({ trip_id: req.params.tripId, id: req.params.pollId })
        .first();
      if (!poll) throw new ApiError(404, 'Poll not found.', 'NOT_FOUND');
      if (poll.status === 'closed') throw new ApiError(409, 'This poll is closed.', 'CONFLICT');

      const existing = await trx('poll_votes')
        .where({ poll_id: poll.id, user_id: req.user.id })
        .first();
      if (existing) throw new ApiError(409, 'You have already voted in this poll.', 'CONFLICT');

      const option = await trx('poll_options')
        .where({ poll_id: poll.id, id: req.validated.optionId })
        .first();
      if (!option) throw new ApiError(404, 'Poll option not found.', 'NOT_FOUND');

      await trx('poll_votes').insert({
        poll_id: poll.id,
        option_id: option.id,
        user_id: req.user.id,
      });
    });
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      throw new ApiError(409, 'You have already voted in this poll.', 'CONFLICT');
    }
    throw err;
  }

  emitToTrip(req.params.tripId, 'trip:updated', { tripId: req.params.tripId, module: 'Polls' });
  return ok(res, await shapePoll(poll));
}

export async function close(req, res) {
  const poll = await db('polls')
    .where({ trip_id: req.params.tripId, id: req.params.pollId })
    .first();
  if (!poll) throw new ApiError(404, 'Poll not found.', 'NOT_FOUND');

  if (req.membership.role !== 'Trip Creator' && poll.created_by !== req.user.id) {
    throw new ApiError(403, 'Only the poll creator or Trip Creator can close this poll.', 'FORBIDDEN');
  }

  if (poll.status === 'closed') {
    emitToTrip(req.params.tripId, 'trip:updated', { tripId: req.params.tripId, module: 'Polls' });
  return ok(res, await shapePoll(poll));
  }

  const updated = await db('polls')
    .where({ id: poll.id, status: 'open' })
    .update({ status: 'closed' });
  poll.status = 'closed';

  if (updated) {
    await notify({
      tripId: req.params.tripId,
      actorId: req.user.id,
      type: 'Poll',
      message: `${req.user.name} closed poll "${poll.question}"`,
      linkSuffix: 'polls',
    });
  }

  emitToTrip(req.params.tripId, 'trip:updated', { tripId: req.params.tripId, module: 'Polls' });
  return ok(res, await shapePoll(poll));
}
