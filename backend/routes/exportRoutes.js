import { Router } from 'express';
import { query } from 'express-validator';
import { validate } from '../middleware/validationMiddleware.js';
import authMiddleware from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import * as exportService from '../services/exportService.js';

const router = Router();

router.use(authMiddleware);

router.get(
  '/',
  requireRole('Manager', 'Qualifications', 'SharedServices'),
  validate([
    query('format')
      .optional()
      .isIn(['csv', 'json'])
      .withMessage('Format must be csv or json'),
  ]),
  async (req, res, next) => {
    try {
      await exportService.streamExport(req.query, req.query.format || 'csv', res);
    } catch (error) {
      next(error);
    }
  },
);

export default router;
