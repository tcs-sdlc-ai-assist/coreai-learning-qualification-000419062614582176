import { Evidence, ExceptionRecord, Program, Policy, sequelize } from '../models/index.js';
import { Op, fn, col, literal } from 'sequelize';

export async function getComplianceStats() {
  try {
    const totalEvidence = await Evidence.count();
    const validatedEvidence = await Evidence.count({
      where: { validationStatus: 'validated' },
    });

    const compliancePercent =
      totalEvidence > 0
        ? Math.round((validatedEvidence / totalEvidence) * 10000) / 100
        : 0;

    const now = new Date();
    const overdueExceptions = await ExceptionRecord.findAll({
      where: {
        state: 'pending',
        slaDueAt: { [Op.lt]: now },
      },
      include: [
        {
          model: Evidence,
          attributes: ['programId'],
        },
      ],
    });

    const overdueProgramIds = new Set();
    for (const exc of overdueExceptions) {
      if (exc.Evidence && exc.Evidence.programId) {
        overdueProgramIds.add(exc.Evidence.programId);
      }
    }
    const overdueCount = overdueProgramIds.size;

    const programs = await Program.findAll({
      include: [
        {
          model: Evidence,
          attributes: ['id', 'validationStatus'],
        },
      ],
    });

    const totalPrograms = programs.length;

    const programStats = programs.map((program) => {
      const evidenceList = program.Evidences || [];
      const total = evidenceList.length;
      const validated = evidenceList.filter(
        (e) => e.validationStatus === 'validated',
      ).length;
      const pct = total > 0 ? Math.round((validated / total) * 10000) / 100 : 0;

      return {
        id: program.id,
        name: program.name,
        status: program.status,
        compliancePercent: pct,
      };
    });

    return {
      compliancePercent,
      overdueCount,
      totalPrograms,
      programs: programStats,
    };
  } catch (error) {
    throw new Error(`Failed to get compliance stats: ${error.message}`);
  }
}

export async function getExceptionPatterns() {
  try {
    const exceptionTrends = await ExceptionRecord.findAll({
      attributes: [
        [fn('DATE', col('createdAt')), 'date'],
        [fn('COUNT', col('id')), 'count'],
      ],
      group: [fn('DATE', col('createdAt'))],
      order: [[fn('DATE', col('createdAt')), 'ASC']],
      raw: true,
    });

    const pendingReviewCount = await ExceptionRecord.count({
      where: { state: 'pending' },
    });

    const resolvedExceptions = await ExceptionRecord.findAll({
      where: {
        state: { [Op.in]: ['approved', 'overridden', 'rejected'] },
      },
      attributes: ['createdAt', 'updatedAt', 'slaDueAt'],
      raw: true,
    });

    let totalResolutionMs = 0;
    let overdueCount = 0;

    for (const exc of resolvedExceptions) {
      const created = new Date(exc.createdAt).getTime();
      const updated = new Date(exc.updatedAt).getTime();
      totalResolutionMs += updated - created;

      if (exc.slaDueAt && new Date(exc.updatedAt) > new Date(exc.slaDueAt)) {
        overdueCount += 1;
      }
    }

    const avgResolutionHours =
      resolvedExceptions.length > 0
        ? Math.round((totalResolutionMs / resolvedExceptions.length / 3600000) * 100) / 100
        : 0;

    const slaMetrics = {
      avgResolutionHours,
      overdueCount,
      totalResolved: resolvedExceptions.length,
    };

    return {
      exceptionTrends,
      pendingReviewCount,
      slaMetrics,
    };
  } catch (error) {
    throw new Error(`Failed to get exception patterns: ${error.message}`);
  }
}
