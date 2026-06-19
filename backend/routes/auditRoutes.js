import { Router } from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import * as auditLogRepository from '../repositories/auditLogRepository.js';

const router = Router();

router.use(authMiddleware);
router.use(requireRole('Manager', 'Qualifications'));

router.get('/', async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 100;
    const offset = parseInt(req.query.offset, 10) || 0;
    const result = await auditLogRepository.getAuditLogs(limit, offset);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
