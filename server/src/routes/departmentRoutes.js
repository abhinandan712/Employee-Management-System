import { Router } from 'express';
import { body } from 'express-validator';
import {
  getDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from '../controllers/departmentController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.use(protect);

router.get('/', getDepartments);
router.get('/:id', getDepartmentById);

router.post(
  '/',
  authorize('admin', 'hr'),
  [
    body('name').trim().notEmpty().withMessage('Department name is required'),
    body('code').trim().notEmpty().withMessage('Department code is required').isLength({ max: 12 }),
    body('budget').optional().isNumeric().withMessage('Budget must be a number'),
    validate,
  ],
  createDepartment
);

router.put(
  '/:id',
  authorize('admin', 'hr'),
  [
    body('name').optional().trim().notEmpty().withMessage('Department name cannot be empty'),
    body('code').optional().trim().notEmpty().isLength({ max: 12 }),
    body('budget').optional().isNumeric(),
    validate,
  ],
  updateDepartment
);

router.delete('/:id', authorize('admin'), deleteDepartment);

export default router;
