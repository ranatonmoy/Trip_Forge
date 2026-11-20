import apiClient, { unwrap } from './client';

export async function updateTripSharing(tripId, { isPublic, regenerate } = {}) {
  const response = await apiClient.patch(`/trips/${tripId}/share`, {
    ...(isPublic !== undefined ? { isPublic } : {}),
    ...(regenerate !== undefined ? { regenerate } : {}),
  });
  return unwrap(response);
}

export async function getPublicSharedTrip(token) {
  const response = await apiClient.get(`/shared/${encodeURIComponent(token)}`);
  return unwrap(response);
}
