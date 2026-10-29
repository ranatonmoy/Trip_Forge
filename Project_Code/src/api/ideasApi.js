import apiClient, { unwrap } from './client';

export async function getIdeas(tripId) {
  const response = await apiClient.get(`/trips/${tripId}/ideas`);
  return unwrap(response);
}

export async function createIdea(tripId, payload) {
  const response = await apiClient.post(`/trips/${tripId}/ideas`, {
    title: payload.title?.trim(),
    location: payload.location?.trim() || '',
    estimatedCost: Number(payload.estimatedCost) || 0,
    notes: payload.notes?.trim() || '',
  });
  return unwrap(response);
}

export async function voteIdea(tripId, ideaId, _userId, value) {
  const response = await apiClient.post(`/trips/${tripId}/ideas/${ideaId}/vote`, {
    value: value === -1 ? -1 : 1,
  });
  return unwrap(response);
}

export async function markIdeaAddedToItinerary(tripId, ideaId) {
  const response = await apiClient.patch(`/trips/${tripId}/ideas/${ideaId}`, {
    addedToItinerary: true,
  });
  return unwrap(response);
}
