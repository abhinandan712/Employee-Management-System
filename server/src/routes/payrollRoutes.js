import { Router } from 'express';
import { body } from 'express-validator';
import {
  getPayrolls,
  createPayroll,
  generateMonthlyPayroll,
  updatePayrollStatus,
} from '../controllers/payrollController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.use(protect);

router.get('/', getPayrolls);

router.post(
  '/',
  authorize('admin', 'hr'),
  [
    body('employee').notEmpty().withMessage('Employee is required'),
    body('month').isInt({ min: 1, max: 12 }).withMessage('Month must be between 1 and 12'),
    body('year').isInt({ min: 2020, max: 2100 }).withMessage('Valid year is required'),
    validate,
  ],
  createPayroll
);

router.post(
  '/generate-monthly',
  authorize('admin', 'hr'),
  [
    body('month').isInt({ min: 1, max: 12 }).withMessage('Month must be between 1 and 12'),
    body('year').isInt({ min: 2020, max: 2100 }).withMessage('Valid year is required'),
    validate,
  ],
  generateMonthlyPayroll
);

router.patch(
  '/:id',
  authorize('admin', 'hr'),
  [
    body('status').optional().isIn(['draft', 'processed', 'paid']).withMessage('Invalid status'),
    validate,
  ],
  updatePayrollStatus
);

export default router;
