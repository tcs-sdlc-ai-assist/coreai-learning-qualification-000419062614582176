import { Op } from 'sequelize';
import { Evidence, ExceptionRecord, Program } from '../models/index.js';
import Papa from 'papaparse';

export async function streamExport(filters, format, res) {
  try {
    const where = {};
    if (filters.programId) {
      where.programId = filters.programId;
    }
    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt[Op.gte] = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.createdAt[Op.lte] = new Date(filters.endDate);
      }
    }

    const evidenceRecords = await Evidence.findAll({
      where,
      include: [
        { model: Program, attributes: ['id', 'name', 'status'] },
        { model: ExceptionRecord, attributes: ['id', 'state', 'confidence', 'slaDueAt', 'justificationText'] },
      ],
      raw: false,
    });

    const data = evidenceRecords.map((record) => {
      const plain = record.get({ plain: true });
      return {
        evidenceId: plain.id,
        programId: plain.programId,
        programName: plain.Program ? plain.Program.name : '',
        programStatus: plain.Program ? plain.Program.status : '',
        employeeRef: plain.employeeRef,
        source: plain.source,
        validationStatus: plain.validationStatus,
        validationConfidence: plain.validationConfidence,
        uploadBatchId: plain.uploadBatchId,
        exceptionState: plain.ExceptionRecord ? plain.ExceptionRecord.state : '',
        exceptionConfidence: plain.ExceptionRecord ? plain.ExceptionRecord.confidence : '',
        slaDueAt: plain.ExceptionRecord ? plain.ExceptionRecord.slaDueAt : '',
        justificationText: plain.ExceptionRecord ? plain.ExceptionRecord.justificationText : '',
        createdAt: plain.createdAt,
        updatedAt: plain.updatedAt,
      };
    });

    if (format === 'csv') {
      const csv = Papa.unparse(data);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=export.csv');
      res.send(csv);
    } else {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename=export.json');
      res.json(data);
    }
  } catch (error) {
    throw new Error(`Failed to export data: ${error.message}`);
  }
}
