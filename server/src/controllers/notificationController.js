import db from '../config/db.js';
import { emitToUser } from '../realtime/io.js';
import { toIsoTimestamp } from '../utils/dates.js';
import { ok } from '../utils/response.js';

export async function list(req, res) {
  const rows = await db('notifications')
    .join('trips', 'trips.id', 'notifications.trip_id')
    .where({ 'notifications.user_id': req.user.id })
    .orderBy('notifications.created_at', 'desc')
    .select('notifications.*', 'trips.name as trip_name');

  return ok(
    res,
    rows.map((n) => ({
      id: n.id,
      tripId: n.trip_id,
      tripName: n.trip_name,
      category: n.category,
      message: n.message,
      link: n.link,
      read: Boolean(n.is_read),
      createdAt: toIsoTimestamp(n.created_at),
    }))
  );
}

export async function unreadCount(req, res) {
  const row = await db('notifications')
    .where({ user_id: req.user.id, is_read: false })
    .count({ count: '*' })
    .first();
  return ok(res, Number(row?.count || 0));
}

export async function markRead(req, res) {
  const notification = await db('notifications')
    .where({ id: req.params.notificationId, user_id: req.user.id })
    .first();
  if (!notification) return ok(res, null);

  await db('notifications').where({ id: notification.id }).update({ is_read: true });
  const trip = await db('trips').where({ id: notification.trip_id }).first();
  emitToUser(req.user.id, 'notification:sync', { notificationId: notification.id });

  return ok(res, {
    id: notification.id,
    tripId: notification.trip_id,
    tripName: trip?.name || 'Trip',
    category: notification.category,
    message: notification.message,
    link: notification.link,
    read: true,
    createdAt: toIsoTimestamp(notification.created_at),
  });
}

export async function markAllRead(req, res) {
  await db('notifications').where({ user_id: req.user.id }).update({ is_read: true });
  emitToUser(req.user.id, 'notification:sync', { all: true });
  return ok(res, []);
}
