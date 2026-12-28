import { Router } from 'express';
import { getDashboardStats } from '../controllers/dashboardController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/stats', protect, authorize('admin', 'hr', 'manager'), getDashboardStats);

export default router;
