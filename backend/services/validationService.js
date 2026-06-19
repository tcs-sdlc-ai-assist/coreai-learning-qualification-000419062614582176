import * as evidenceRepository from '../repositories/evidenceRepository.js';
import * as exceptionRepository from '../repositories/exceptionRepository.js';
import * as policyRepository from '../repositories/policyRepository.js';
import * as auditLogService from './auditLogService.js';

const SLA_DURATION_HOURS = parseInt(process.env.SLA_DURATION_HOURS || '72', 10);

export async function validateBatch(uploadBatchId, userId) {
  try {
    const evidenceRecords = await evidenceRepository.getEvidenceByBatch(uploadBatchId);
    const validatedRecords = [];

    for (const evidence of evidenceRecords) {
      const policies = await policyRepository.listPolicies({ programId: evidence.programId });

      let confidence = 'High';

      if (policies.length > 0) {
        const policy = policies[0];
        const parsedFields = evidence.parsedFields || {};
        const score = typeof parsedFields.score === 'number'
          ? parsedFields.score
          : parseFloat(parsedFields.score) || 0;

        if (score >= policy.minimumScore) {
          confidence = 'High';
        } else if (score >= policy.minimumScore * 0.8) {
          confidence = 'Medium';
        } else {
          confidence = 'Low';
        }
      }

      const validationStatus = confidence === 'High' ? 'validated' : 'exception';

      await evidenceRepository.updateEvidence(evidence.id, {
        validationStatus,
        validationConfidence: confidence,
      });

      if (confidence !== 'High') {
        const slaDueAt = new Date();
        slaDueAt.setHours(slaDueAt.getHours() + SLA_DURATION_HOURS);

        await exceptionRepository.createException({
          evidenceId: evidence.id,
          confidence,
          state: 'pending',
          slaDueAt,
        });
      }

      validatedRecords.push({
        evidenceId: evidence.id,
        validationStatus,
        validationConfidence: confidence,
      });
    }

    await auditLogService.logAction(userId, 'VALIDATE', 'Evidence', uploadBatchId);

    return { validatedRecords };
  } catch (error) {
    throw new Error(`Failed to validate batch: ${error.message}`);
  }
}
