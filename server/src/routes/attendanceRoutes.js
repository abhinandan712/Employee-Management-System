import { Router } from 'express';
import { body } from 'express-validator';
import {
  getAttendance,
  checkIn,
  checkOut,
  markAttendance,
  getTodayStatus,
} from '../controllers/attendanceController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.use(protect);

router.get('/', getAttendance);
router.get('/today', getTodayStatus);
router.post('/check-in', checkIn);
router.post('/check-out', checkOut);

router.post(
  '/mark',
  authorize('admin', 'hr', 'manager'),
  [
    body('employee').notEmpty().withMessage('Employee ID is required'),
    body('date')
      .matches(/^\d{4}-\d{2}-\d{2}$/)
      .withMessage('Date must be in YYYY-MM-DD format'),
    body('status')
      .isIn(['present', 'absent', 'late', 'half-day', 'remote', 'on-leave'])
      .withMessage('Invalid attendance status'),
    validate,
  ],
  markAttendance
);

export default router;
