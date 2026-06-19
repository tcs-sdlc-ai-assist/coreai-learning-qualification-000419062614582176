import * as policyRepository from '../repositories/policyRepository.js';
import * as policyVersionRepository from '../repositories/policyVersionRepository.js';
import * as auditLogService from './auditLogService.js';
import { sequelize } from '../models/index.js';

export class NotFoundError extends Error {
  constructor(message = 'Resource not found') {
    super(message);
    this.name = 'NotFoundError';
  }
}

export async function listPolicies(filter) {
  try {
    return await policyRepository.listPolicies(filter);
  } catch (error) {
    throw new Error(`Failed to list policies: ${error.message}`);
  }
}

export async function getPolicy(id) {
  try {
    const policy = await policyRepository.getPolicyById(id);
    if (!policy) {
      throw new NotFoundError(`Policy with id ${id} not found`);
    }
    return policy;
  } catch (error) {
    if (error instanceof NotFoundError) {
      throw error;
    }
    throw new Error(`Failed to get policy: ${error.message}`);
  }
}

export async function createPolicy(data, userId) {
  try {
    const policy = await policyRepository.createPolicy({
      ...data,
      currentVersion: 1,
    });
    await auditLogService.logAction(userId, 'CREATE', 'Policy', policy.id);
    return policy;
  } catch (error) {
    throw new Error(`Failed to create policy: ${error.message}`);
  }
}

export async function updatePolicy(id, data, userId) {
  const transaction = await sequelize.transaction();
  try {
    const policy = await policyRepository.getPolicyById(id);
    if (!policy) {
      await transaction.rollback();
      throw new NotFoundError(`Policy with id ${id} not found`);
    }

    const snapshot = JSON.stringify({
      minimumScore: policy.minimumScore,
      retakeLogic: policy.retakeLogic,
      exemptions: policy.exemptions,
      programId: policy.programId,
      currentVersion: policy.currentVersion,
    });

    await policyVersionRepository.appendVersion(
      policy.id,
      policy.currentVersion,
      snapshot,
    );

    const updatedPolicy = await policyRepository.updatePolicy(id, {
      ...data,
      currentVersion: policy.currentVersion + 1,
    });

    await auditLogService.logAction(userId, 'UPDATE', 'Policy', id);

    await transaction.commit();
    return updatedPolicy;
  } catch (error) {
    try {
      await transaction.rollback();
    } catch {
      // transaction already rolled back
    }
    if (error instanceof NotFoundError) {
      throw error;
    }
    throw new Error(`Failed to update policy: ${error.message}`);
  }
}

export async function getPolicyVersions(policyId) {
  try {
    return await policyVersionRepository.listVersionsByPolicyId(policyId);
  } catch (error) {
    throw new Error(`Failed to get policy versions: ${error.message}`);
  }
}
