import Department from '../models/Department.js';
import Employee from '../models/Employee.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDepartments = asyncHandler(async (req, res) => {
  const { search = '', status } = req.query;
  const filter = {};

  if (status) filter.status = status;
  if (search.trim()) {
    filter.$or = [
      { name: { $regex: search.trim(), $options: 'i' } },
      { code: { $regex: search.trim(), $options: 'i' } },
      { location: { $regex: search.trim(), $options: 'i' } },
    ];
  }

  const departments = await Department.find(filter)
    .populate('manager', 'firstName lastName employeeId designation email')
    .sort({ name: 1 })
    .lean();

  const counts = await Employee.aggregate([
    { $match: { status: 'active' } },
    {
      $group: {
        _id: '$department',
        count: { $sum: 1 },
        totalPayroll: { $sum: '$salary.basic' },
        activeEmployees: {
          $push: {
            _id: '$_id',
            employeeId: '$employeeId',
            firstName: '$firstName',
            lastName: '$lastName',
            designation: '$designation',
            email: '$email',
            status: '$status',
          },
        },
      },
    },
  ]);

  const countMap = new Map(counts.map((c) => [String(c._id), c]));

  const data = departments.map((dept) => {
    const stats = countMap.get(String(dept._id)) || {
      count: 0,
      totalPayroll: 0,
      activeEmployees: [],
    };
    return {
      ...dept,
      employeeCount: stats.count,
      monthlyBasePayroll: stats.totalPayroll,
      activeEmployees: stats.activeEmployees.sort((a, b) =>
        `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`)
      ),
    };
  });

  res.status(200).json({
    success: true,
    count: data.length,
    data,
  });
});

export const getDepartmentById = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id)
    .populate('manager', 'firstName lastName employeeId designation email');

  if (!department) {
    throw new ApiError(404, 'Department not found.');
  }

  const employees = await Employee.find({ department: department._id })
    .select('employeeId firstName lastName email designation status employmentType')
    .sort({ firstName: 1 });

  res.status(200).json({
    success: true,
    data: { ...department.toObject(), employees },
  });
});

export const createDepartment = asyncHandler(async (req, res) => {
  const { name, code, description, location, budget, manager, status } = req.body;

  const department = await Department.create({
    name,
    code: code.toUpperCase(),
    description,
    location,
    budget: budget || 0,
    manager: manager || null,
    status: status || 'active',
  });

  res.status(201).json({
    success: true,
    message: 'Department created successfully.',
    data: department,
  });
});

export const updateDepartment = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id);
  if (!department) {
    throw new ApiError(404, 'Department not found.');
  }

  const allowed = ['name', 'code', 'description', 'location', 'budget', 'manager', 'status'];
  allowed.forEach((key) => {
    if (req.body[key] !== undefined) {
      department[key] = key === 'manager' && !req.body[key] ? null : req.body[key];
    }
  });

  await department.save();

  res.status(200).json({
    success: true,
    message: 'Department updated successfully.',
    data: department,
  });
});

export const deleteDepartment = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id);
  if (!department) {
    throw new ApiError(404, 'Department not found.');
  }

  const assignedCount = await Employee.countDocuments({ department: department._id });
  if (assignedCount > 0) {
    throw new ApiError(
      400,
      `Cannot delete department with ${assignedCount} assigned employee(s). Reassign them first.`
    );
  }

  await department.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Department deleted successfully.',
  });
});
