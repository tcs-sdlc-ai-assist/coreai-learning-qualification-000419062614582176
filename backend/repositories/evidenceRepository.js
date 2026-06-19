import { Evidence } from '../models/index.js';

export async function bulkCreateWithDedup(records) {
  const results = await Evidence.bulkCreate(records, {
    ignoreDuplicates: true,
  });

  const created = results.filter((r) => r.isNewRecord !== false).length;
  const skipped = records.length - created;

  return { created, skipped };
}

export async function getEvidenceByBatch(uploadBatchId) {
  return Evidence.findAll({
    where: { uploadBatchId },
  });
}

export async function getEvidenceByProgram(programId) {
  return Evidence.findAll({
    where: { programId },
  });
}

export async function getEvidenceById(id) {
  return Evidence.findByPk(id);
}

export async function updateEvidence(id, data) {
  const evidence = await Evidence.findByPk(id);
  if (!evidence) {
    return null;
  }
  return evidence.update(data);
}
