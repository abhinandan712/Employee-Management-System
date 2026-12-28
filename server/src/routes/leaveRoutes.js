import { Router } from 'express';
import { body } from 'express-validator';
import {
  getLeaveRequests,
  createLeaveRequest,
  reviewLeaveRequest,
  cancelLeaveRequest,
} from '../controllers/leaveController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.use(protect);

router.get('/', getLeaveRequests);

router.post(
  '/',
  [
    body('leaveType')
      .isIn(['annual', 'sick', 'casual', 'maternity', 'paternity', 'unpaid'])
      .withMessage('Invalid leave type'),
    body('startDate').isISO8601().withMessage('Valid start date is required'),
    body('endDate').isISO8601().withMessage('Valid end date is required'),
    body('reason').trim().notEmpty().withMessage('Reason is required'),
    validate,
  ],
  createLeaveRequest
);

router.patch(
  '/:id/review',
  authorize('admin', 'hr', 'manager'),
  [
    body('status').isIn(['approved', 'rejected']).withMessage('Status must be approved or rejected'),
    validate,
  ],
  reviewLeaveRequest
);

router.patch('/:id/cancel', cancelLeaveRequest);

export default router;
