import Employee from '../models/Employee.js';
import Department from '../models/Department.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const generateEmployeeId = async () => {
  const count = await Employee.countDocuments();
  let num = count + 1;
  let candidate = `EMP-${String(num).padStart(4, '0')}`;
  while (await Employee.exists({ employeeId: candidate })) {
    num += 1;
    candidate = `EMP-${String(num).padStart(4, '0')}`;
  }
  return candidate;
};

export const getEmployees = asyncHandler(async (req, res) => {
  const {
    search = '',
    department,
    status,
    employmentType,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = req.query;

  const filter = {};
  if (department) filter.department = department;
  if (status) filter.status = status;
  if (employmentType) filter.employmentType = employmentType;
  if (search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { firstName: regex },
      { lastName: regex },
      { email: regex },
      { employeeId: regex },
      { designation: regex },
    ];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 10));
  const skip = (pageNum - 1) * limitNum;

  const allowedSorts = ['createdAt', 'firstName', 'lastName', 'joinDate', 'employeeId', 'status'];
  const sortField = allowedSorts.includes(sortBy) ? sortBy : 'createdAt';
  const sortDir = sortOrder === 'asc' ? 1 : -1;

  const [employees, total] = await Promise.all([
    Employee.find(filter)
      .populate('department', 'name code')
      .populate('manager', 'firstName lastName employeeId')
      .sort({ [sortField]: sortDir })
      .skip(skip)
      .limit(limitNum),
    Employee.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: employees,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    },
  });
});

export const getEmployeeById = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id)
    .populate('department', 'name code location')
    .populate('manager', 'firstName lastName employeeId designation email');

  if (!employee) {
    throw new ApiError(404, 'Employee not found.');
  }

  // Employees can only view their own full record unless elevated role
  if (
    req.user.role === 'employee' &&
    String(req.user.employee?._id || req.user.employee) !== String(employee._id)
  ) {
    throw new ApiError(403, 'You are not authorized to view this employee profile.');
  }

  res.status(200).json({
    success: true,
    data: employee,
  });
});

export const createEmployee = asyncHandler(async (req, res) => {
  const deptExists = await Department.exists({ _id: req.body.department });
  if (!deptExists) {
    throw new ApiError(400, 'Selected department does not exist.');
  }

  const employeeId = req.body.employeeId?.trim() || (await generateEmployeeId());

  const employee = await Employee.create({
    ...req.body,
    employeeId: employeeId.toUpperCase(),
    email: req.body.email.toLowerCase(),
    manager: req.body.manager || null,
  });

  // Automatically link to an existing user account with the same email if unlinked
  await User.findOneAndUpdate(
    { email: employee.email, employee: null },
    { employee: employee._id }
  );

  const populated = await Employee.findById(employee._id)
    .populate('department', 'name code')
    .populate('manager', 'firstName lastName employeeId');

  res.status(201).json({
    success: true,
    message: 'Employee added successfully.',
    data: populated,
  });
});

export const updateEmployee = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) {
    throw new ApiError(404, 'Employee not found.');
  }

  if (req.body.department) {
    const deptExists = await Department.exists({ _id: req.body.department });
    if (!deptExists) {
      throw new ApiError(400, 'Selected department does not exist.');
    }
  }

  const allowed = [
    'firstName',
    'lastName',
    'email',
    'phone',
    'department',
    'designation',
    'employmentType',
    'status',
    'joinDate',
    'salary',
    'manager',
    'location',
    'address',
    'emergencyContact',
    'leaveBalance',
  ];

  allowed.forEach((key) => {
    if (req.body[key] !== undefined) {
      employee[key] = key === 'manager' && !req.body[key] ? null : req.body[key];
    }
  });

  await employee.save();

  const populated = await Employee.findById(employee._id)
    .populate('department', 'name code')
    .populate('manager', 'firstName lastName employeeId');

  res.status(200).json({
    success: true,
    message: 'Employee updated successfully.',
    data: populated,
  });
});

export const deleteEmployee = asyncHandler(async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) {
    throw new ApiError(404, 'Employee not found.');
  }

  await User.updateMany({ employee: employee._id }, { $set: { employee: null } });
  await employee.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Employee deleted successfully.',
  });
});
