import apiClient, { unwrap } from './client';

export async function getItinerary(tripId) {
  const response = await apiClient.get(`/trips/${tripId}/itinerary`);
  return unwrap(response);
}

export async function addActivity(tripId, activity) {
  const response = await apiClient.post(`/trips/${tripId}/itinerary`, {
    day: Number(activity.day) || 1,
    title: activity.title?.trim(),
    time: activity.time || '09:00',
    location: activity.location?.trim() || '',
    cost: Number(activity.cost) || 0,
    notes: activity.notes?.trim() || '',
  });
  return unwrap(response);
}

export async function updateActivity(tripId, activityId, updates) {
  const response = await apiClient.patch(`/trips/${tripId}/itinerary/${activityId}`, {
    ...(updates.day !== undefined ? { day: Number(updates.day) } : {}),
    ...(updates.title !== undefined ? { title: updates.title.trim() } : {}),
    ...(updates.time !== undefined ? { time: updates.time } : {}),
    ...(updates.location !== undefined ? { location: updates.location.trim() } : {}),
    ...(updates.cost !== undefined ? { cost: Number(updates.cost) || 0 } : {}),
    ...(updates.notes !== undefined ? { notes: updates.notes.trim() } : {}),
  });
  return unwrap(response);
}

export async function deleteActivity(tripId, activityId) {
  const response = await apiClient.delete(`/trips/${tripId}/itinerary/${activityId}`);
  return unwrap(response);
}

export async function reorderDayActivity(tripId, day, activityId, direction) {
  await apiClient.patch(`/trips/${tripId}/itinerary/reorder`, {
    day,
    activityId,
    direction,
  });
  return getItinerary(tripId);
}

export async function reorderItineraryActivities(tripId, { day, orderedIds }) {
  const response = await apiClient.patch(`/trips/${tripId}/itinerary/reorder`, {
    day,
    orderedIds,
  });
  return unwrap(response);
}
