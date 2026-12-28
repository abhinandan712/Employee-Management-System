import Attendance from '../models/Attendance.js';
import Employee from '../models/Employee.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const todayISO = () => new Date().toISOString().slice(0, 10);

export const getAttendance = asyncHandler(async (req, res) => {
  const { date, startDate, endDate, employee, status, page = 1, limit = 25 } = req.query;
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

  if (date) {
    filter.date = date;
  } else if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = startDate;
    if (endDate) filter.date.$lte = endDate;
  }

  if (status) filter.status = status;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 25));
  const skip = (pageNum - 1) * limitNum;

  const [records, total] = await Promise.all([
    Attendance.find(filter)
      .populate({
        path: 'employee',
        select: 'employeeId firstName lastName designation department',
        populate: { path: 'department', select: 'name code' },
      })
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Attendance.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: records,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    },
  });
});

export const checkIn = asyncHandler(async (req, res) => {
  const employeeId = req.user.employee?._id || req.user.employee || req.body.employee;
  if (!employeeId) {
    throw new ApiError(400, 'No employee profile linked to your account.');
  }

  const date = todayISO();
  const existing = await Attendance.findOne({ employee: employeeId, date });
  if (existing && existing.checkIn) {
    throw new ApiError(409, 'Already checked in for today.');
  }

  const now = new Date();
  const isLate = now.getHours() > 9 || (now.getHours() === 9 && now.getMinutes() > 30);
  const status = req.body.status === 'remote' ? 'remote' : isLate ? 'late' : 'present';

  const record = existing
    ? await Attendance.findByIdAndUpdate(
        existing._id,
        { checkIn: now, status, notes: req.body.notes || existing.notes },
        { new: true }
      )
    : await Attendance.create({
        employee: employeeId,
        date,
        checkIn: now,
        status,
        notes: req.body.notes || '',
      });

  res.status(200).json({
    success: true,
    message: `Checked in at ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`,
    data: record,
  });
});

export const checkOut = asyncHandler(async (req, res) => {
  const employeeId = req.user.employee?._id || req.user.employee || req.body.employee;
  if (!employeeId) {
    throw new ApiError(400, 'No employee profile linked to your account.');
  }

  const date = todayISO();
  const record = await Attendance.findOne({ employee: employeeId, date });
  if (!record || !record.checkIn) {
    throw new ApiError(400, 'Please check in first before checking out.');
  }
  if (record.checkOut) {
    throw new ApiError(409, 'Already checked out for today.');
  }

  record.checkOut = new Date();
  if (req.body.notes) record.notes = req.body.notes;
  await record.save();

  res.status(200).json({
    success: true,
    message: `Checked out successfully (${record.workHours} hrs logged).`,
    data: record,
  });
});

export const markAttendance = asyncHandler(async (req, res) => {
  const { employee, date, status, checkIn: ci, checkOut: co, notes } = req.body;

  const exists = await Employee.exists({ _id: employee });
  if (!exists) {
    throw new ApiError(404, 'Employee not found.');
  }

  let record = await Attendance.findOne({ employee, date });
  if (record) {
    record.status = status;
    if (ci !== undefined) record.checkIn = ci || null;
    if (co !== undefined) record.checkOut = co || null;
    if (notes !== undefined) record.notes = notes;
    await record.save();
  } else {
    record = await Attendance.create({
      employee,
      date,
      status,
      checkIn: ci || null,
      checkOut: co || null,
      notes: notes || '',
    });
  }

  const populated = await Attendance.findById(record._id).populate(
    'employee',
    'employeeId firstName lastName designation'
  );

  res.status(200).json({
    success: true,
    message: 'Attendance record saved.',
    data: populated,
  });
});

export const getTodayStatus = asyncHandler(async (req, res) => {
  const employeeId = req.user.employee?._id || req.user.employee;
  if (!employeeId) {
    return res.status(200).json({ success: true, data: null });
  }

  const record = await Attendance.findOne({ employee: employeeId, date: todayISO() });
  res.status(200).json({
    success: true,
    data: record,
  });
});
