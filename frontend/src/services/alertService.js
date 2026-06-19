import api from './api';

export async function getUnreadAlerts() {
  try {
    const response = await api.get('/alerts/unread');
    return response.data;
  } catch (error) {
    throw error;
  }
}

export async function markAlertRead(id) {
  try {
    const response = await api.put(`/alerts/${id}/read`);
    return response.data;
  } catch (error) {
    throw error;
  }
}
