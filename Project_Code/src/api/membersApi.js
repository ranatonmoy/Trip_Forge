import apiClient, { unwrap } from './client';

export async function getMembers(tripId) {
  const response = await apiClient.get(`/trips/${tripId}/members`);
  return unwrap(response);
}

export async function getPendingJoinRequests(tripId) {
  const response = await apiClient.get(`/trips/${tripId}/join-requests`);
  return unwrap(response);
}

export async function approveJoinRequest(tripId, requestId) {
  const response = await apiClient.post(`/trips/${tripId}/join-requests/${requestId}/approve`);
  return unwrap(response);
}

export async function rejectJoinRequest(tripId, requestId) {
  const response = await apiClient.post(`/trips/${tripId}/join-requests/${requestId}/reject`);
  return unwrap(response);
}

export async function regenerateInviteCode(tripId) {
  const response = await apiClient.post(`/trips/${tripId}/invite-code`);
  return unwrap(response);
}

export async function removeMember(tripId, memberId) {
  const response = await apiClient.delete(`/trips/${tripId}/members/${memberId}`);
  return unwrap(response);
}

export async function leaveTrip(tripId) {
  const response = await apiClient.post(`/trips/${tripId}/leave`);
  return unwrap(response);
}
