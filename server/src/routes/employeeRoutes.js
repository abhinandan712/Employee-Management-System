import { Router } from 'express';
import { body } from 'express-validator';
import {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from '../controllers/employeeController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.use(protect);

router.get('/', authorize('admin', 'hr', 'manager'), getEmployees);
router.get('/:id', getEmployeeById);

router.post(
  '/',
  authorize('admin', 'hr'),
  [
    body('firstName').trim().notEmpty().withMessage('First name is required'),
    body('lastName').trim().notEmpty().withMessage('Last name is required'),
    body('email').trim().isEmail().withMessage('Valid email is required'),
    body('department').notEmpty().withMessage('Department is required'),
    body('designation').trim().notEmpty().withMessage('Designation is required'),
    body('salary.basic').optional().isFloat({ min: 0 }).withMessage('Basic salary must be >= 0'),
    validate,
  ],
  createEmployee
);

router.put(
  '/:id',
  authorize('admin', 'hr'),
  [
    body('email').optional().trim().isEmail().withMessage('Valid email is required'),
    body('salary.basic').optional().isFloat({ min: 0 }).withMessage('Basic salary must be >= 0'),
    validate,
  ],
  updateEmployee
);

router.delete('/:id', authorize('admin'), deleteEmployee);

export default router;
