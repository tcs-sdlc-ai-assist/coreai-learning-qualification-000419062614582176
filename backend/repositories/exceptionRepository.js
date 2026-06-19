import { ExceptionRecord, Evidence } from '../models/index.js';

export async function listExceptions(filter = {}) {
  const where = {};
  if (filter.state) {
    where.state = filter.state;
  }
  if (filter.reviewerId) {
    where.reviewerId = filter.reviewerId;
  }

  return ExceptionRecord.findAll({
    where,
    include: [{ model: Evidence }],
    order: [['slaDueAt', 'ASC']],
  });
}

export async function getExceptionById(id) {
  return ExceptionRecord.findByPk(id, {
    include: [{ model: Evidence }],
  });
}

export async function createException(data) {
  return ExceptionRecord.create(data);
}

export async function updateException(id, data) {
  const exception = await ExceptionRecord.findByPk(id);
  if (!exception) {
    return null;
  }
  return exception.update(data);
}
