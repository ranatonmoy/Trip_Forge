import { withTransaction } from '../config/db.js';
import ApiError from '../utils/apiError.js';
import { newId } from '../utils/ids.js';
import { generateUniqueInviteCode } from '../utils/inviteCode.js';
import { bdToPaise } from '../utils/money.js';
import { isValidIsoDate } from '../utils/dates.js';
import { ok } from '../utils/response.js';
import { TRIP_TEMPLATES } from '../data/tripTemplates.js';
import { enrichTrip } from '../services/tripService.js';

function formatIsoDate(date) {
  return date.toISOString().slice(0, 10);
}

function resolveTripDates(startDateInput, durationDays) {
  let startDate;
  if (startDateInput) {
    if (!isValidIsoDate(startDateInput)) {
      throw new ApiError(400, 'Start date must be a valid YYYY-MM-DD calendar date.', 'VALIDATION_ERROR');
    }
    startDate = new Date(`${startDateInput}T00:00:00Z`);
  } else {
    startDate = new Date();
    startDate.setUTCDate(startDate.getUTCDate() + 14);
  }
  const endDate = new Date(startDate);
  endDate.setUTCDate(endDate.getUTCDate() + Math.max(durationDays - 1, 0));
  return {
    startDate: formatIsoDate(startDate),
    endDate: formatIsoDate(endDate),
  };
}

export async function listTemplates(_req, res) {
  const summaries = TRIP_TEMPLATES.map((tpl) => ({
    id: tpl.id,
    name: tpl.name,
    destination: tpl.destination,
    durationDays: tpl.durationDays,
    budget: tpl.budget,
    tagline: tpl.tagline,
    description: tpl.description,
    highlights: tpl.highlights,
    activityCount: tpl.activities.length,
    packingCount: tpl.packingItems.length,
  }));
  return ok(res, summaries);
}

export async function cloneTemplate(req, res) {
  const template = TRIP_TEMPLATES.find((tpl) => tpl.id === req.params.templateId);
  if (!template) {
    throw new ApiError(404, 'Trip template not found.', 'NOT_FOUND');
  }

  const tripId = newId('trip');
  const now = new Date();
  const payload = req.validated || {};
  const customName = payload.name?.trim() || template.name;
  const { startDate, endDate } = resolveTripDates(payload.startDate, template.durationDays);

  await withTransaction(async (trx) => {
    const inviteCode = await generateUniqueInviteCode(template.destination, trx);
    await trx('trips').insert({
      id: tripId,
      name: customName,
      destination: template.destination,
      start_date: startDate,
      end_date: endDate,
      budget_paise: bdToPaise(template.budget),
      description: template.description,
      invite_code: inviteCode,
      created_by: req.user.id,
      latitude: template.latitude,
      longitude: template.longitude,
      created_at: now,
    });

    await trx('trip_members').insert({
      trip_id: tripId,
      user_id: req.user.id,
      role: 'Trip Creator',
      status: 'approved',
      joined_at: now,
    });

    for (let day = 1; day <= template.durationDays; day += 1) {
      await trx('itinerary_days').insert({
        id: newId('day'),
        trip_id: tripId,
        day_number: day,
        created_at: now,
      });
    }

    const dayOrderCounter = new Map();
    for (const act of template.activities) {
      const sortOrder = dayOrderCounter.get(act.day) ?? 0;
      dayOrderCounter.set(act.day, sortOrder + 1);
      await trx('activities').insert({
        id: newId('act'),
        trip_id: tripId,
        day_number: act.day,
        title: act.title,
        time: act.time,
        location: act.location,
        cost_paise: bdToPaise(act.cost),
        notes: act.notes,
        sort_order: sortOrder,
        created_by: req.user.id,
      });
    }

    for (const title of template.packingItems) {
      await trx('packing_items').insert({
        id: newId('pack'),
        trip_id: tripId,
        title,
        assignee_id: null,
        packed: false,
      });
    }

    if (template.starterNote) {
      await trx('discussion_posts').insert({
        id: newId('post'),
        trip_id: tripId,
        author_id: req.user.id,
        content: template.starterNote,
        created_at: now,
      });
    }

    await trx('trip_updates').insert({
      id: newId('upd'),
      trip_id: tripId,
      text: `${req.user.name} created this trip from the "${template.name}" template`,
      created_at: now,
    });
  });

  const created = await enrichTrip(tripId, req.user.id);
  return ok(res, created, 201);
}
