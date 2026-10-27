import db, { withTransaction } from '../config/db.js';
import ApiError from '../utils/apiError.js';
import { newId } from '../utils/ids.js';
import { bdToPaise, paiseToBd } from '../utils/money.js';
import { notify } from '../utils/notify.js';
import { ok } from '../utils/response.js';

export async function list(req, res) {
  const rows = await db('expenses')
    .where({ trip_id: req.params.tripId })
    .orderBy('date', 'desc');
  const out = [];
  for (const row of rows) {
    const payer = await db('users').where({ id: row.payer_id }).first();
    const participants = await db('expense_participants')
      .where({ expense_id: row.id })
      .select('user_id');
    out.push({
      id: row.id,
      title: row.title,
      amount: paiseToBd(row.amount_paise),
      payerId: row.payer_id,
      payerName: payer?.name || 'Trip Member',
      participantIds: participants.map((p) => p.user_id),
      date: row.date,
    });
  }
  return ok(res, out);
}

export async function create(req, res) {
  const payer = await db('users').where({ id: req.validated.payerId }).first();
  if (!payer) throw new ApiError(404, 'Payer not found.', 'NOT_FOUND');

  for (const id of req.validated.participantIds) {
    const member = await db('trip_members')
      .where({ trip_id: req.params.tripId, user_id: id, status: 'approved' })
      .first();
    if (!member) {
      throw new ApiError(400, 'Every participant must be a trip member.', 'VALIDATION_ERROR');
    }
  }

  const expense = {
    id: newId('exp'),
    trip_id: req.params.tripId,
    title: req.validated.title,
    amount_paise: bdToPaise(req.validated.amount),
    payer_id: req.validated.payerId,
    date: req.validated.date || new Date().toISOString().slice(0, 10),
  };

  await withTransaction(async (trx) => {
    await trx('expenses').insert(expense);
    await trx('expense_participants').insert(
      req.validated.participantIds.map((user_id) => ({ expense_id: expense.id, user_id }))
    );
  });

  await notify({
    tripId: req.params.tripId,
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
      participantIds: req.validated.participantIds,
      date: expense.date,
    },
    201
  );
}

export async function update(req, res) {
  const existing = await db('expenses')
    .where({ trip_id: req.params.tripId, id: req.params.expenseId })
    .first();
  if (!existing) throw new ApiError(404, 'Expense not found.', 'NOT_FOUND');

  if (req.membership.role !== 'Trip Creator' && existing.payer_id !== req.user.id) {
    throw new ApiError(403, 'You can only edit or delete your own content.', 'FORBIDDEN');
  }

  await withTransaction(async (trx) => {
    await trx('expenses')
      .where({ id: existing.id })
      .update({
        ...(req.validated.title !== undefined ? { title: req.validated.title } : {}),
        ...(req.validated.amount !== undefined
          ? { amount_paise: bdToPaise(req.validated.amount) }
          : {}),
        ...(req.validated.payerId !== undefined ? { payer_id: req.validated.payerId } : {}),
        ...(req.validated.date !== undefined ? { date: req.validated.date } : {}),
      });
    if (req.validated.participantIds) {
      await trx('expense_participants').where({ expense_id: existing.id }).delete();
      await trx('expense_participants').insert(
        req.validated.participantIds.map((user_id) => ({ expense_id: existing.id, user_id }))
      );
    }
  });

  const out = await db('expenses').where({ id: existing.id }).first();
  const payer = await db('users').where({ id: out.payer_id }).first();
  const participants = await db('expense_participants').where({ expense_id: existing.id });

  return ok(res, {
    id: out.id,
    title: out.title,
    amount: paiseToBd(out.amount_paise),
    payerId: out.payer_id,
    payerName: payer?.name || 'Trip Member',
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
  return ok(res, { deleted: true, id: existing.id });
}
