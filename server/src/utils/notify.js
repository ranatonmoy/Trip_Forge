import db from '../config/db.js';
import { emitToTrip, emitToUser } from '../realtime/io.js';
import { toIsoTimestamp } from './dates.js';
import { newId } from './ids.js';

export async function notify({ tripId, actorId, type, message, linkSuffix = 'overview' }) {
  const [trip, members] = await Promise.all([
    db('trips').where({ id: tripId }).select('name').first(),
    db('trip_members')
      .join('trips', 'trips.id', 'trip_members.trip_id')
      .where({ 'trip_members.trip_id': tripId, 'trip_members.status': 'approved' })
      .select('trip_members.user_id'),
  ]);
  const now = new Date();
  const rows = members.filter((m) => m.user_id !== actorId).map((m) => ({
    id: newId('notif'), trip_id: tripId, user_id: m.user_id,
    category: type, message, link: `/trips/${tripId}/${linkSuffix}`, is_read: false,
    created_at: now,
  }));
  if (rows.length) await db('notifications').insert(rows);
  await db('trip_updates').insert({
    id: newId('upd'), trip_id: tripId, text: message,
    created_at: now,
  });

  for (const row of rows) {
    emitToUser(row.user_id, 'notification:new', {
      id: row.id,
      tripId: row.trip_id,
      tripName: trip?.name || 'Trip',
      category: row.category,
      message: row.message,
      link: row.link,
      read: false,
      createdAt: toIsoTimestamp(row.created_at),
    });
  }
  emitToTrip(tripId, 'trip:updated', { tripId, module: type, message });
}
