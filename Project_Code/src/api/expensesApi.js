import apiClient, { unwrap } from './client';
import { getLocalTodayIso } from '../utils/dateUtils';

export async function getExpenses(tripId) {
  const response = await apiClient.get(`/trips/${tripId}/expenses`);
  return unwrap(response);
}

export async function addExpense(tripId, payload) {
  const response = await apiClient.post(`/trips/${tripId}/expenses`, {
    title: payload.title?.trim(),
    amount: Number(payload.amount),
    payerId: payload.payerId,
    participantIds: payload.participantIds,
    date: payload.date || getLocalTodayIso(),
  });
  return unwrap(response);
}

export async function updateExpense(tripId, expenseId, payload) {
  const response = await apiClient.patch(`/trips/${tripId}/expenses/${expenseId}`, payload);
  return unwrap(response);
}

export async function deleteExpense(tripId, expenseId) {
  const response = await apiClient.delete(`/trips/${tripId}/expenses/${expenseId}`);
  return unwrap(response);
}
