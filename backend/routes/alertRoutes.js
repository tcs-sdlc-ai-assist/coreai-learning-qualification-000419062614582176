import { Router } from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import * as alertService from '../services/alertService.js';

const router = Router();

router.use(authMiddleware);

router.get('/unread', async (req, res, next) => {
  try {
    const alerts = await alertService.getUnreadAlerts(req.user.id);
    res.json(alerts);
  } catch (error) {
    next(error);
  }
});

router.put('/:id/read', async (req, res, next) => {
  try {
    const result = await alertService.markAsRead(req.params.id, req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
