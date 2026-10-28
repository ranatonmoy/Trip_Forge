import apiClient, { unwrap } from './client';

export async function getTrips() {
  const response = await apiClient.get('/trips');
  return unwrap(response);
}

export async function getTripById(tripId) {
  const response = await apiClient.get(`/trips/${tripId}`);
  return unwrap(response);
}

export async function createTrip(payload) {
  const response = await apiClient.post('/trips', {
    name: payload.name?.trim(),
    destination: payload.destination?.trim(),
    startDate: payload.startDate,
    endDate: payload.endDate,
    budget: Number(payload.budget) || 0,
    description: payload.description?.trim() || '',
  });
  return unwrap(response);
}

export async function updateTrip(tripId, updates) {
  const response = await apiClient.patch(`/trips/${tripId}`, {
    ...(updates.name !== undefined ? { name: updates.name.trim() } : {}),
    ...(updates.destination !== undefined ? { destination: updates.destination.trim() } : {}),
    ...(updates.startDate !== undefined ? { startDate: updates.startDate } : {}),
    ...(updates.endDate !== undefined ? { endDate: updates.endDate } : {}),
    ...(updates.budget !== undefined ? { budget: Number(updates.budget) || 0 } : {}),
    ...(updates.description !== undefined ? { description: updates.description.trim() } : {}),
  });
  return unwrap(response);
}

export async function deleteTrip(tripId) {
  const response = await apiClient.delete(`/trips/${tripId}`);
  return unwrap(response);
}

export async function requestJoinTripByCode(inviteCode) {
  const response = await apiClient.post('/trips/join-request', {
    inviteCode: inviteCode.trim(),
  });
  return unwrap(response);
}

export async function joinTripByCode(inviteCode) {
  return requestJoinTripByCode(inviteCode);
}

export async function getUserPendingRequests() {
  const response = await apiClient.get('/users/me/join-requests');
  return unwrap(response);
}

export async function cancelUserPendingRequest(requestId) {
  const response = await apiClient.delete(`/users/me/join-requests/${requestId}`);
  return unwrap(response);
}

export async function getRecentUpdates(tripId) {
  const response = await apiClient.get(`/trips/${tripId}/updates`);
  return unwrap(response);
}
