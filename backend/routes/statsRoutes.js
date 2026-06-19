import { Router } from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import * as analyticsService from '../services/analyticsService.js';

const router = Router();

router.use(authMiddleware);

router.get('/compliance', async (req, res, next) => {
  try {
    const stats = await analyticsService.getComplianceStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
});

router.get('/exception-patterns', async (req, res, next) => {
  try {
    const patterns = await analyticsService.getExceptionPatterns();
    res.json(patterns);
  } catch (error) {
    next(error);
  }
});

export default router;
