import { PolicyVersion } from '../models/index.js';

export async function appendVersion(policyId, versionNo, snapshot) {
  return PolicyVersion.create({
    policyId,
    versionNo,
    snapshot,
    createdAt: new Date(),
  });
}

export async function listVersionsByPolicyId(policyId) {
  return PolicyVersion.findAll({
    where: { policyId },
    order: [['versionNo', 'DESC']],
  });
}
