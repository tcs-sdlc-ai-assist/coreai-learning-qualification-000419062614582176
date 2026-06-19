import { Router } from 'express';
import { body, param } from 'express-validator';
import { validate } from '../middleware/validationMiddleware.js';
import authMiddleware from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import * as exceptionService from '../services/exceptionService.js';

const router = Router();

router.use(authMiddleware);

router.get('/', async (req, res, next) => {
  try {
    const result = await exceptionService.listExceptions(req.query);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.put(
  '/:id',
  requireRole('Manager', 'Qualifications'),
  validate([
    body('action').notEmpty().withMessage('Action is required'),
    body('justificationText').optional().isString().withMessage('Justification text must be a string'),
  ]),
  async (req, res, next) => {
    try {
      const result = await exceptionService.resolveException(
        req.params.id,
        req.body.action,
        req.body.justificationText,
        req.user.id,
      );
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
);

export default router;
