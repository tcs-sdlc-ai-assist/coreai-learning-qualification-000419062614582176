import * as alertRepository from '../repositories/alertRepository.js';

export async function getUnreadAlerts(userId) {
  try {
    return await alertRepository.getUnreadAlerts(userId);
  } catch (error) {
    throw new Error(`Failed to get unread alerts: ${error.message}`);
  }
}

export async function markAsRead(id, userId) {
  try {
    return await alertRepository.markAlertRead(id, userId);
  } catch (error) {
    throw new Error(`Failed to mark alert as read: ${error.message}`);
  }
}

export async function createAlert(userId, message) {
  try {
    return await alertRepository.createAlert({ userId, message });
  } catch (error) {
    throw new Error(`Failed to create alert: ${error.message}`);
  }
}
