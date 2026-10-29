import apiClient, { unwrap } from './client';

function emitNotificationsUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tripforge:notifications-updated'));
  }
}

export async function getNotifications() {
  const response = await apiClient.get('/notifications');
  return unwrap(response);
}

export async function getUnreadNotificationCount() {
  const response = await apiClient.get('/notifications/unread-count');
  return unwrap(response);
}

export async function markNotificationAsRead(notificationId) {
  const response = await apiClient.patch(`/notifications/${notificationId}/read`);
  emitNotificationsUpdated();
  return unwrap(response);
}

export async function markAllNotificationsAsRead() {
  const response = await apiClient.patch('/notifications/read-all');
  emitNotificationsUpdated();
  return unwrap(response);
}
