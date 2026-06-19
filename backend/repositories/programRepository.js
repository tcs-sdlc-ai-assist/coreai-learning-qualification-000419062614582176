import { Program, Policy } from '../models/index.js';

export async function listPrograms(filter = {}) {
  const where = {};
  if (filter.status) {
    where.status = filter.status;
  }

  return Program.findAll({
    where,
    order: [['createdAt', 'DESC']],
  });
}

export async function getProgramById(id) {
  return Program.findByPk(id, {
    include: [{ model: Policy }],
  });
}

export async function createProgram(data) {
  return Program.create(data);
}

export async function updateProgram(id, data) {
  const program = await Program.findByPk(id);
  if (!program) {
    return null;
  }
  return program.update(data);
}

export async function archiveProgram(id) {
  const program = await Program.findByPk(id);
  if (!program) {
    return null;
  }
  return program.update({ status: 'archived' });
}
