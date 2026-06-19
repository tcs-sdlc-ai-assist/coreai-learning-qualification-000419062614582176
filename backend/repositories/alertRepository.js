import { Alert } from '../models/index.js';

export async function getUnreadAlerts(userId) {
  return Alert.findAll({
    where: { userId, isRead: false },
    order: [['createdAt', 'DESC']],
  });
}

export async function markAlertRead(id, userId) {
  const alert = await Alert.findOne({
    where: { id, userId },
  });
  if (!alert) {
    return null;
  }
  return alert.update({ isRead: true });
}

export async function createAlert(data) {
  return Alert.create(data);
}
