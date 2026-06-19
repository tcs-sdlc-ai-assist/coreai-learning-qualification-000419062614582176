import { Router } from 'express';
import { body, param } from 'express-validator';
import { validate } from '../middleware/validationMiddleware.js';
import authMiddleware from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import * as policyService from '../services/policyService.js';

const router = Router();

router.use(authMiddleware);

router.get('/', async (req, res, next) => {
  try {
    const result = await policyService.listPolicies(req.query);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.post(
  '/',
  requireRole('Manager', 'Qualifications'),
  validate([
    body('programId').notEmpty().withMessage('Program ID is required'),
    body('minimumScore').isNumeric().withMessage('Minimum score must be a number'),
    body('retakeLogic').notEmpty().withMessage('Retake logic is required'),
    body('exemptions').notEmpty().withMessage('Exemptions is required'),
  ]),
  async (req, res, next) => {
    try {
      const policy = await policyService.createPolicy(req.body, req.user.id);
      res.status(201).json(policy);
    } catch (error) {
      next(error);
    }
  },
);

router.get('/:id', async (req, res, next) => {
  try {
    const policy = await policyService.getPolicy(req.params.id);
    res.json(policy);
  } catch (error) {
    next(error);
  }
});

router.put(
  '/:id',
  requireRole('Manager', 'Qualifications'),
  validate([
    body('programId').optional().notEmpty().withMessage('Program ID cannot be empty'),
    body('minimumScore').optional().isNumeric().withMessage('Minimum score must be a number'),
    body('retakeLogic').optional().notEmpty().withMessage('Retake logic cannot be empty'),
    body('exemptions').optional().notEmpty().withMessage('Exemptions cannot be empty'),
  ]),
  async (req, res, next) => {
    try {
      const policy = await policyService.updatePolicy(req.params.id, req.body, req.user.id);
      res.json(policy);
    } catch (error) {
      next(error);
    }
  },
);

router.get('/:id/versions', async (req, res, next) => {
  try {
    const versions = await policyService.getPolicyVersions(req.params.id);
    res.json(versions);
  } catch (error) {
    next(error);
  }
});

export default router;
