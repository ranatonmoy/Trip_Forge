import apiClient, { unwrap } from './client';

export async function getDiscussionPosts(tripId) {
  const response = await apiClient.get(`/trips/${tripId}/discussion`);
  return unwrap(response);
}

export async function createDiscussionPost(tripId, content) {
  const response = await apiClient.post(`/trips/${tripId}/discussion`, {
    content: content?.trim(),
  });
  return unwrap(response);
}

export async function addDiscussionReply(tripId, postId, content) {
  const response = await apiClient.post(`/trips/${tripId}/discussion/${postId}/replies`, {
    content: content?.trim(),
  });
  return unwrap(response);
}
