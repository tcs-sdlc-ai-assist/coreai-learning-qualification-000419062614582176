import * as auditLogRepository from '../repositories/auditLogRepository.js';

export async function logAction(userId, action, entity, entityId) {
  try {
    return await auditLogRepository.appendLog({ userId, action, entity, entityId });
  } catch (error) {
    throw new Error(`Failed to log action: ${error.message}`);
  }
}
