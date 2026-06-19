import { AuditLog } from '../models/index.js';

export async function appendLog(data) {
  return AuditLog.create({
    ...data,
    timestampUtc: new Date(),
  });
}

export async function getAuditLogs(limit = 100, offset = 0) {
  return AuditLog.findAndCountAll({
    order: [['timestampUtc', 'DESC']],
    limit,
    offset,
  });
}

export async function getAuditLogsByEntity(entity, entityId) {
  return AuditLog.findAll({
    where: { entity, entityId },
  });
}
