import LeaveRequest from '../models/LeaveRequest.js';
import Employee from '../models/Employee.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const calcDays = (start, end) => {
  const ms = new Date(end).setHours(0, 0, 0, 0) - new Date(start).setHours(0, 0, 0, 0);
  return Math.max(1, Math.floor(ms / (1000 * 60 * 60 * 24)) + 1);
};

export const getLeaveRequests = asyncHandler(async (req, res) => {
  const { status, leaveType, employee, page = 1, limit = 20 } = req.query;
  const filter = {};

  if (req.user.role === 'employee') {
    if (!req.user.employee) {
      return res.status(200).json({
        success: true,
        data: [],
        pagination: { total: 0, page: 1, limit: Number(limit), totalPages: 0 },
      });
    }
    filter.employee = req.user.employee._id || req.user.employee;
  } else if (employee) {
    filter.employee = employee;
  }

  if (status) filter.status = status;
  if (leaveType) filter.leaveType = leaveType;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [requests, total] = await Promise.all([
    LeaveRequest.find(filter)
      .populate({
        path: 'employee',
        select: 'employeeId firstName lastName designation department leaveBalance',
        populate: { path: 'department', select: 'name code' },
      })
      .populate('reviewedBy', 'name role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    LeaveRequest.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: requests,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    },
  });
});

export const createLeaveRequest = asyncHandler(async (req, res) => {
  const employeeId =
    ['admin', 'hr'].includes(req.user.role) && req.body.employee
      ? req.body.employee
      : req.user.employee?._id || req.user.employee;

  if (!employeeId) {
    throw new ApiError(400, 'No employee profile linked to your account.');
  }

  const employee = await Employee.findById(employeeId);
  if (!employee) {
    throw new ApiError(404, 'Employee not found.');
  }

  const { leaveType, startDate, endDate, reason } = req.body;
  if (new Date(endDate) < new Date(startDate)) {
    throw new ApiError(400, 'End date cannot be earlier than start date.');
  }

  const days = calcDays(startDate, endDate);

  if (['annual', 'sick', 'casual'].includes(leaveType)) {
    const balance = employee.leaveBalance?.[leaveType] ?? 0;
    if (days > balance) {
      throw new ApiError(
        400,
        `Insufficient ${leaveType} leave balance. Available: ${balance} day(s), requested: ${days} day(s).`
      );
    }
  }

  const leave = await LeaveRequest.create({
    employee: employee._id,
    leaveType,
    startDate,
    endDate,
    days,
    reason,
    status: 'pending',
  });

  const populated = await LeaveRequest.findById(leave._id).populate(
    'employee',
    'employeeId firstName lastName designation'
  );

  res.status(201).json({
    success: true,
    message: 'Leave request submitted successfully.',
    data: populated,
  });
});

export const reviewLeaveRequest = asyncHandler(async (req, res) => {
  const { status, reviewComment = '' } = req.body;
  const leave = await LeaveRequest.findById(req.params.id);

  if (!leave) {
    throw new ApiError(404, 'Leave request not found.');
  }
  if (leave.status !== 'pending') {
    throw new ApiError(400, `Leave request has already been ${leave.status}.`);
  }

  leave.status = status;
  leave.reviewComment = reviewComment;
  leave.reviewedBy = req.user._id;
  leave.reviewedAt = new Date();
  await leave.save();

  if (status === 'approved' && ['annual', 'sick', 'casual'].includes(leave.leaveType)) {
    await Employee.findByIdAndUpdate(leave.employee, {
      $inc: { [`leaveBalance.${leave.leaveType}`]: -leave.days },
    });
  }

  const populated = await LeaveRequest.findById(leave._id)
    .populate('employee', 'employeeId firstName lastName designation')
    .populate('reviewedBy', 'name role');

  res.status(200).json({
    success: true,
    message: `Leave request ${status}.`,
    data: populated,
  });
});

export const cancelLeaveRequest = asyncHandler(async (req, res) => {
  const leave = await LeaveRequest.findById(req.params.id);
  if (!leave) {
    throw new ApiError(404, 'Leave request not found.');
  }

  const userEmpId = String(req.user.employee?._id || req.user.employee || '');
  const isOwner = userEmpId && userEmpId === String(leave.employee);
  if (!isOwner && !['admin', 'hr'].includes(req.user.role)) {
    throw new ApiError(403, 'Not authorized to cancel this leave request.');
  }

  if (leave.status !== 'pending') {
    throw new ApiError(400, 'Only pending leave requests can be cancelled.');
  }

  leave.status = 'cancelled';
  await leave.save();

  res.status(200).json({
    success: true,
    message: 'Leave request cancelled.',
    data: leave,
  });
});
