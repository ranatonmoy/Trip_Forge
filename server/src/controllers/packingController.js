import db from '../config/db.js';
import ApiError from '../utils/apiError.js';
import { newId } from '../utils/ids.js';
import { notify } from '../utils/notify.js';
import { emitToTrip } from '../realtime/io.js';
import { ok } from '../utils/response.js';

async function shapePackingItem(row) {
  const assignee = row.assignee_id ? await db('users').where({ id: row.assignee_id }).first() : null;
  return {
    id: row.id,
    title: row.title,
    assigneeId: row.assignee_id || '',
    assigneeName: assignee?.name || 'Unassigned',
    packed: Boolean(row.packed),
  };
}

export async function list(req, res) {
  const rows = await db('packing_items')
    .where({ trip_id: req.params.tripId })
    .orderBy('id', 'asc');
  return ok(res, await Promise.all(rows.map(shapePackingItem)));
}

export async function create(req, res) {
  if (req.validated.assigneeId) {
    const member = await db('trip_members')
      .where({ trip_id: req.params.tripId, user_id: req.validated.assigneeId, status: 'approved' })
      .first();
    if (!member) {
      throw new ApiError(400, 'Assignee must be a trip member.', 'VALIDATION_ERROR');
    }
  }

  const row = {
    id: newId('pack'),
    trip_id: req.params.tripId,
    title: req.validated.title,
    assignee_id: req.validated.assigneeId || null,
    packed: false,
  };
  await db('packing_items').insert(row);
  const shaped = await shapePackingItem(row);

  await notify({
    tripId: req.params.tripId,
    actorId: req.user.id,
    type: 'Packing',
    message: row.assignee_id
      ? `${req.user.name} assigned "${row.title}" to ${shaped.assigneeName}`
      : `${req.user.name} added "${row.title}" to Packing`,
    linkSuffix: 'packing',
  });

  return ok(res, shaped, 201);
}

export async function toggle(req, res) {
  const row = await db('packing_items')
    .where({ trip_id: req.params.tripId, id: req.params.itemId })
    .first();
  if (!row) throw new ApiError(404, 'Packing item not found.', 'NOT_FOUND');

  await db('packing_items').where({ id: row.id }).update({ packed: !row.packed });
  row.packed = !row.packed;
  emitToTrip(req.params.tripId, 'trip:updated', { tripId: req.params.tripId, module: 'Packing' });
  return ok(res, await shapePackingItem(row));
}

export async function assign(req, res) {
  const row = await db('packing_items')
    .where({ trip_id: req.params.tripId, id: req.params.itemId })
    .first();
  if (!row) throw new ApiError(404, 'Packing item not found.', 'NOT_FOUND');

  const assigneeId = req.validated.assigneeId || null;
  if (assigneeId) {
    const member = await db('trip_members')
      .where({ trip_id: req.params.tripId, user_id: assigneeId, status: 'approved' })
      .first();
    if (!member) {
      throw new ApiError(400, 'Assignee must be a trip member.', 'VALIDATION_ERROR');
    }
  }

  await db('packing_items').where({ id: row.id }).update({ assignee_id: assigneeId });
  row.assignee_id = assigneeId;
  const shaped = await shapePackingItem(row);

  if (assigneeId) {
    await notify({
      tripId: req.params.tripId,
      actorId: req.user.id,
      type: 'Packing',
      message: `${req.user.name} assigned "${row.title}" to ${shaped.assigneeName}`,
      linkSuffix: 'packing',
    });
  } else {
    emitToTrip(req.params.tripId, 'trip:updated', { tripId: req.params.tripId, module: 'Packing' });
  }

  return ok(res, shaped);
}

export async function remove(req, res) {
  const deleted = await db('packing_items')
    .where({ trip_id: req.params.tripId, id: req.params.itemId })
    .delete();
  if (!deleted) throw new ApiError(404, 'Packing item not found.', 'NOT_FOUND');
  emitToTrip(req.params.tripId, 'trip:updated', { tripId: req.params.tripId, module: 'Packing' });
  return ok(res, { deleted: true, id: req.params.itemId });
}
