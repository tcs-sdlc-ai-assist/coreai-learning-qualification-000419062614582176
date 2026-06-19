import { Policy, Program } from '../models/index.js';

export async function listPolicies(filter = {}) {
  const where = {};
  if (filter.programId) {
    where.programId = filter.programId;
  }

  return Policy.findAll({
    where,
    include: [{ model: Program }],
  });
}

export async function getPolicyById(id) {
  return Policy.findByPk(id, {
    include: [{ model: Program }],
  });
}

export async function createPolicy(data) {
  return Policy.create(data);
}

export async function updatePolicy(id, data) {
  const policy = await Policy.findByPk(id);
  if (!policy) {
    return null;
  }
  return policy.update(data);
}
