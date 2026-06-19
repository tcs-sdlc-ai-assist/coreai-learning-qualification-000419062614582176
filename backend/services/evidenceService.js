import * as evidenceRepository from '../repositories/evidenceRepository.js';
import * as auditLogService from './auditLogService.js';
import { v4 as uuidv4 } from 'uuid';
import { parse } from 'csv-parse/sync';

export async function uploadEvidence(file, programId, userId) {
  try {
    const uploadBatchId = uuidv4();
    let rows = [];

    const isCsv =
      file.mimetype === 'text/csv' ||
      file.mimetype === 'application/vnd.ms-excel';

    if (isCsv) {
      const csvContent = file.buffer.toString('utf-8');
      rows = parse(csvContent, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });
    } else {
      const jsonContent = file.buffer.toString('utf-8');
      const parsed = JSON.parse(jsonContent);
      rows = Array.isArray(parsed) ? parsed : [parsed];
    }

    const records = rows.map((row) => ({
      programId,
      employeeRef: row.employeeRef || row.employee_ref || row.employeeId || '',
      source: row.source || file.originalname || 'upload',
      parsedFields: row,
      uploadBatchId,
      validationStatus: 'pending',
    }));

    const { created, skipped } = await evidenceRepository.bulkCreateWithDedup(records);

    await auditLogService.logAction(userId, 'UPLOAD', 'Evidence', uploadBatchId);

    const parsedPreview = rows.slice(0, 10);

    return {
      parsedPreview,
      skippedDuplicates: skipped,
      totalRows: rows.length,
      uploadBatchId,
    };
  } catch (error) {
    throw new Error(`Failed to upload evidence: ${error.message}`);
  }
}
