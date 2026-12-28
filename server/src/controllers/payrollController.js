import Payroll from '../models/Payroll.js';
import Employee from '../models/Employee.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getPayrolls = asyncHandler(async (req, res) => {
  const { month, year, status, employee, page = 1, limit = 25 } = req.query;
  const filter = {};

  if (req.user.role === 'employee') {
    if (!req.user.employee) {
      return res.status(200).json({
        success: true,
        data: [],
        summary: { totalNet: 0, totalGross: 0, count: 0 },
        pagination: { total: 0, page: 1, limit: Number(limit), totalPages: 0 },
      });
    }
    filter.employee = req.user.employee._id || req.user.employee;
  } else if (employee) {
    filter.employee = employee;
  }

  if (month) filter.month = Number(month);
  if (year) filter.year = Number(year);
  if (status) filter.status = status;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 25));
  const skip = (pageNum - 1) * limitNum;

  const [records, total, summaryAgg] = await Promise.all([
    Payroll.find(filter)
      .populate({
        path: 'employee',
        select: 'employeeId firstName lastName designation department',
        populate: { path: 'department', select: 'name code' },
      })
      .sort({ year: -1, month: -1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Payroll.countDocuments(filter),
    Payroll.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalNet: { $sum: '$netSalary' },
          totalGross: { $sum: { $add: ['$basicSalary', '$allowances', '$bonus'] } },
          totalTax: { $sum: '$tax' },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  const summary = summaryAgg[0] || { totalNet: 0, totalGross: 0, totalTax: 0, count: 0 };

  res.status(200).json({
    success: true,
    data: records,
    summary,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    },
  });
});

export const createPayroll = asyncHandler(async (req, res) => {
  const { employee: empId, month, year, bonus = 0, tax = 0, paymentMethod, notes } = req.body;

  const emp = await Employee.findById(empId);
  if (!emp) {
    throw new ApiError(404, 'Employee not found.');
  }

  const basicSalary = req.body.basicSalary ?? emp.salary?.basic ?? 0;
  const allowances = req.body.allowances ?? emp.salary?.allowances ?? 0;
  const deductions = req.body.deductions ?? emp.salary?.deductions ?? 0;

  const payroll = await Payroll.create({
    employee: emp._id,
    month: Number(month),
    year: Number(year),
    basicSalary,
    allowances,
    bonus,
    deductions,
    tax,
    paymentMethod: paymentMethod || 'bank-transfer',
    notes: notes || '',
    status: 'processed',
  });

  const populated = await Payroll.findById(payroll._id).populate(
    'employee',
    'employeeId firstName lastName designation'
  );

  res.status(201).json({
    success: true,
    message: 'Payroll record generated.',
    data: populated,
  });
});

export const generateMonthlyPayroll = asyncHandler(async (req, res) => {
  const month = Number(req.body.month);
  const year = Number(req.body.year);

  const employees = await Employee.find({ status: { $in: ['active', 'on-leave', 'probation'] } });
  let created = 0;
  let skipped = 0;

  for (const emp of employees) {
    const exists = await Payroll.exists({ employee: emp._id, month, year });
    if (exists) {
      skipped += 1;
      continue;
    }

    const basicSalary = emp.salary?.basic || 0;
    const allowances = emp.salary?.allowances || 0;
    const deductions = emp.salary?.deductions || 0;
    const tax = Number(((basicSalary + allowances) * 0.1).toFixed(2));

    await Payroll.create({
      employee: emp._id,
      month,
      year,
      basicSalary,
      allowances,
      bonus: 0,
      deductions,
      tax,
      status: 'processed',
    });
    created += 1;
  }

  res.status(201).json({
    success: true,
    message: `Payroll run complete: ${created} created, ${skipped} already existed.`,
    data: { created, skipped, month, year },
  });
});

export const updatePayrollStatus = asyncHandler(async (req, res) => {
  const { status, bonus, tax, notes } = req.body;
  const payroll = await Payroll.findById(req.params.id);

  if (!payroll) {
    throw new ApiError(404, 'Payroll record not found.');
  }

  if (status) {
    payroll.status = status;
    if (status === 'paid' && !payroll.paidAt) {
      payroll.paidAt = new Date();
    }
  }
  if (bonus !== undefined) payroll.bonus = Number(bonus);
  if (tax !== undefined) payroll.tax = Number(tax);
  if (notes !== undefined) payroll.notes = notes;

  await payroll.save();

  res.status(200).json({
    success: true,
    message: 'Payroll record updated.',
    data: payroll,
  });
});
