import apiClient, { unwrap } from './client';

export async function getPackingItems(tripId) {
  const response = await apiClient.get(`/trips/${tripId}/packing`);
  return unwrap(response);
}

export async function addPackingItem(tripId, { title, assigneeId = '' }) {
  const response = await apiClient.post(`/trips/${tripId}/packing`, {
    title: title?.trim(),
    assigneeId: assigneeId || '',
  });
  return unwrap(response);
}

export async function togglePackingItem(tripId, itemId) {
  const response = await apiClient.patch(`/trips/${tripId}/packing/${itemId}/toggle`);
  return unwrap(response);
}

export async function assignPackingItem(tripId, itemId, assigneeId = '') {
  const response = await apiClient.patch(`/trips/${tripId}/packing/${itemId}`, {
    assigneeId: assigneeId || '',
  });
  return unwrap(response);
}

export async function deletePackingItem(tripId, itemId) {
  const response = await apiClient.delete(`/trips/${tripId}/packing/${itemId}`);
  return unwrap(response);
}
