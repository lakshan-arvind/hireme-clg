import { apiRequest } from './apiClient';

export async function getNotifications() {
  return apiRequest('/notifications');
}

export async function markNotificationRead(id) {
  return apiRequest(`/notifications/${id}/read`, { method: 'PATCH' });
}

export async function markAllNotificationsRead() {
  return apiRequest('/notifications/read-all', { method: 'PATCH' });
}
