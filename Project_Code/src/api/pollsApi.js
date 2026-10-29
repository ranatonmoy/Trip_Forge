import apiClient, { unwrap } from './client';

export async function getPolls(tripId) {
  const response = await apiClient.get(`/trips/${tripId}/polls`);
  return unwrap(response);
}

export async function createPoll(tripId, { question, options }) {
  const response = await apiClient.post(`/trips/${tripId}/polls`, {
    question: question?.trim(),
    options,
  });
  return unwrap(response);
}

export async function votePoll(tripId, pollId, optionId) {
  const response = await apiClient.post(`/trips/${tripId}/polls/${pollId}/vote`, {
    optionId,
  });
  return unwrap(response);
}

export async function closePoll(tripId, pollId) {
  const response = await apiClient.patch(`/trips/${tripId}/polls/${pollId}/close`);
  return unwrap(response);
}
