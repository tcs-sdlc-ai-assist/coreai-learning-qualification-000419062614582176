import { Router } from 'express';
import { body, param } from 'express-validator';
import { validate } from '../middleware/validationMiddleware.js';
import authMiddleware from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import * as programService from '../services/programService.js';

const router = Router();

router.use(authMiddleware);

router.get('/', async (req, res, next) => {
  try {
    const result = await programService.listPrograms(req.query);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.post(
  '/',
  requireRole('Manager', 'Qualifications'),
  validate([
    body('name').notEmpty().withMessage('Name is required'),
    body('targetAudience').notEmpty().withMessage('Target audience is required'),
    body('dueDateLogic').notEmpty().withMessage('Due date logic is required'),
    body('status').notEmpty().withMessage('Status is required'),
  ]),
  async (req, res, next) => {
    try {
      const program = await programService.createProgram(req.body, req.user.id);
      res.status(201).json(program);
    } catch (error) {
      next(error);
    }
  },
);

router.get('/:id', async (req, res, next) => {
  try {
    const program = await programService.getProgram(req.params.id);
    res.json(program);
  } catch (error) {
    next(error);
  }
});

router.put(
  '/:id',
  requireRole('Manager', 'Qualifications'),
  validate([
    body('name').optional().notEmpty().withMessage('Name cannot be empty'),
    body('targetAudience').optional().notEmpty().withMessage('Target audience cannot be empty'),
    body('dueDateLogic').optional().notEmpty().withMessage('Due date logic cannot be empty'),
    body('status').optional().notEmpty().withMessage('Status cannot be empty'),
  ]),
  async (req, res, next) => {
    try {
      const program = await programService.updateProgram(req.params.id, req.body, req.user.id);
      res.json(program);
    } catch (error) {
      next(error);
    }
  },
);

router.delete(
  '/:id',
  requireRole('Manager', 'Qualifications'),
  async (req, res, next) => {
    try {
      const result = await programService.archiveProgram(req.params.id, req.user.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
);

export default router;
