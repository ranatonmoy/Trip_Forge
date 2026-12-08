import db, { withTransaction } from '../config/db.js';
import ApiError from '../utils/apiError.js';
import { newId } from '../utils/ids.js';
import { bdToPaise, paiseToBd } from '../utils/money.js';
import { notify } from '../utils/notify.js';
import { emitToTrip } from '../realtime/io.js';
import { ok } from '../utils/response.js';

async function assertApprovedTripMembers(tripId, userIds, errorMessage) {
  const uniqueIds = [...new Set(userIds)];
  const rows = await db('trip_members')
    .where({ trip_id: tripId, status: 'approved' })
    .whereIn('user_id', uniqueIds)
    .select('user_id');
  if (rows.length !== uniqueIds.length) {
    throw new ApiError(400, errorMessage, 'VALIDATION_ERROR');
  }
  return uniqueIds;
}

export async function list(req, res) {
  const rows = await db('expenses')
    .where({ trip_id: req.params.tripId })
    .orderBy([
      { column: 'date', order: 'desc' },
      { column: 'id', order: 'desc' },
    ]);

  if (rows.length === 0) {
    return ok(res, []);
  }

  const payerIds = [...new Set(rows.map((r) => r.payer_id))];
  const expenseIds = rows.map((r) => r.id);

  const [payers, participants] = await Promise.all([
    db('users').whereIn('id', payerIds).select('id', 'name'),
    db('expense_participants')
      .whereIn('expense_id', expenseIds)
      .orderBy('user_id', 'asc')
      .select('expense_id', 'user_id'),
  ]);

  const payerNameMap = new Map(payers.map((u) => [u.id, u.name]));
  const participantsByExpenseId = new Map();
  for (const participant of participants) {
    const listForExpense = participantsByExpenseId.get(participant.expense_id) || [];
    listForExpense.push(participant.user_id);
    participantsByExpenseId.set(participant.expense_id, listForExpense);
  }

  const out = rows.map((row) => ({
    id: row.id,
    title: row.title,
    amount: paiseToBd(row.amount_paise),
    payerId: row.payer_id,
    payerName: payerNameMap.get(row.payer_id) || 'Former member',
    participantIds: participantsByExpenseId.get(row.id) || [],
    date: row.date,
  }));

  return ok(res, out);
}

export async function create(req, res) {
  const tripId = req.params.tripId;
  await assertApprovedTripMembers(
    tripId,
    [req.validated.payerId],
    'Payer must be an approved trip member.'
  );
  const participantIds = await assertApprovedTripMembers(
    tripId,
    req.validated.participantIds,
    'Every participant must be a trip member.'
  );

  const payer = await db('users').where({ id: req.validated.payerId }).first();
  if (!payer) throw new ApiError(404, 'Payer not found.', 'NOT_FOUND');

  const amountPaise = bdToPaise(req.validated.amount);
  if (amountPaise <= 0) {
    throw new ApiError(400, 'Expense amount must be at least 0.01.', 'VALIDATION_ERROR');
  }

  const expense = {
    id: newId('exp'),
    trip_id: tripId,
    title: req.validated.title,
    amount_paise: amountPaise,
    payer_id: req.validated.payerId,
    date: req.validated.date || new Date().toISOString().slice(0, 10),
  };

  await withTransaction(async (trx) => {
    await trx('expenses').insert(expense);
    await trx('expense_participants').insert(
      participantIds.map((user_id) => ({ expense_id: expense.id, user_id }))
    );
  });

  await notify({
    tripId,
    actorId: req.user.id,
    type: 'Expense',
    message: `${req.user.name} added expense "${expense.title}" (৳${paiseToBd(expense.amount_paise).toLocaleString('en-BD')})`,
    linkSuffix: 'expenses',
  });

  return ok(
    res,
    {
      id: expense.id,
      title: expense.title,
      amount: paiseToBd(expense.amount_paise),
      payerId: expense.payer_id,
      payerName: payer.name,
      participantIds,
      date: expense.date,
    },
    201
  );
}

export async function update(req, res) {
  const tripId = req.params.tripId;
  const existing = await db('expenses')
    .where({ trip_id: tripId, id: req.params.expenseId })
    .first();
  if (!existing) throw new ApiError(404, 'Expense not found.', 'NOT_FOUND');

  if (req.membership.role !== 'Trip Creator' && existing.payer_id !== req.user.id) {
    throw new ApiError(403, 'You can only edit or delete your own content.', 'FORBIDDEN');
  }

  if (req.validated.payerId !== undefined) {
    await assertApprovedTripMembers(
      tripId,
      [req.validated.payerId],
      'Payer must be an approved trip member.'
    );
  }

  let participantIds;
  if (req.validated.participantIds !== undefined) {
    participantIds = await assertApprovedTripMembers(
      tripId,
      req.validated.participantIds,
      'Every participant must be a trip member.'
    );
  }

  const patch = {
    ...(req.validated.title !== undefined ? { title: req.validated.title } : {}),
    ...(req.validated.amount !== undefined
      ? { amount_paise: bdToPaise(req.validated.amount) }
      : {}),
    ...(req.validated.payerId !== undefined ? { payer_id: req.validated.payerId } : {}),
    ...(req.validated.date !== undefined ? { date: req.validated.date } : {}),
  };

  if (patch.amount_paise !== undefined && patch.amount_paise <= 0) {
    throw new ApiError(400, 'Expense amount must be at least 0.01.', 'VALIDATION_ERROR');
  }

  await withTransaction(async (trx) => {
    if (Object.keys(patch).length > 0) {
      await trx('expenses').where({ id: existing.id }).update(patch);
    }
    if (participantIds) {
      await trx('expense_participants').where({ expense_id: existing.id }).delete();
      await trx('expense_participants').insert(
        participantIds.map((user_id) => ({ expense_id: existing.id, user_id }))
      );
    }
  });

  const out = await db('expenses').where({ id: existing.id }).first();
  const payer = await db('users').where({ id: out.payer_id }).first();
  const participants = await db('expense_participants')
    .where({ expense_id: existing.id })
    .orderBy('user_id', 'asc');

  emitToTrip(req.params.tripId, 'trip:updated', { tripId: req.params.tripId, module: 'Expenses' });
  return ok(res, {
    id: out.id,
    title: out.title,
    amount: paiseToBd(out.amount_paise),
    payerId: out.payer_id,
    payerName: payer?.name || 'Former member',
    participantIds: participants.map((p) => p.user_id),
    date: out.date,
  });
}

export async function remove(req, res) {
  const existing = await db('expenses')
    .where({ trip_id: req.params.tripId, id: req.params.expenseId })
    .first();
  if (!existing) throw new ApiError(404, 'Expense not found.', 'NOT_FOUND');

  if (req.membership.role !== 'Trip Creator' && existing.payer_id !== req.user.id) {
    throw new ApiError(403, 'You can only edit or delete your own content.', 'FORBIDDEN');
  }

  await db('expenses').where({ id: existing.id }).delete();
  emitToTrip(req.params.tripId, 'trip:updated', { tripId: req.params.tripId, module: 'Expenses' });
  return ok(res, { deleted: true, id: existing.id });
}
