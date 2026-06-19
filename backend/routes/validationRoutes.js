import { Router } from 'express';
import { body } from 'express-validator';
import { validate } from '../middleware/validationMiddleware.js';
import authMiddleware from '../middleware/authMiddleware.js';
import * as validationService from '../services/validationService.js';

const router = Router();

router.use(authMiddleware);

router.post(
  '/',
  validate([
    body('uploadBatchId').notEmpty().withMessage('Upload batch ID is required'),
  ]),
  async (req, res, next) => {
    try {
      const result = await validationService.validateBatch(req.body.uploadBatchId, req.user.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
);

export default router;
