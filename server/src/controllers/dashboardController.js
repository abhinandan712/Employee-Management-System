import Employee from '../models/Employee.js';
import Department from '../models/Department.js';
import Attendance from '../models/Attendance.js';
import LeaveRequest from '../models/LeaveRequest.js';
import Payroll from '../models/Payroll.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const getDashboardStats = asyncHandler(async (req, res) => {
  const today = new Date().toISOString().slice(0, 10);

  const [
    totalEmployees,
    activeEmployees,
    departmentCount,
    pendingLeaves,
    todayAttendanceAgg,
    deptHeadcount,
    leaveStatusAgg,
    payrollTrendAgg,
    recentEmployees,
    recentLeaves,
  ] = await Promise.all([
    Employee.countDocuments(),
    Employee.countDocuments({ status: 'active' }),
    Department.countDocuments({ status: 'active' }),
    LeaveRequest.countDocuments({ status: 'pending' }),
    Attendance.aggregate([
      { $match: { date: today } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Employee.aggregate([
      { $match: { status: { $ne: 'terminated' } } },
      { $group: { _id: '$department', employees: { $sum: 1 } } },
      {
        $lookup: {
          from: 'departments',
          localField: '_id',
          foreignField: '_id',
          as: 'dept',
        },
      },
      { $unwind: '$dept' },
      { $project: { name: '$dept.name', code: '$dept.code', employees: 1, _id: 0 } },
      { $sort: { employees: -1 } },
    ]),
    LeaveRequest.aggregate([
      { $group: { _id: '$status', value: { $sum: 1 } } },
      { $project: { name: '$_id', value: 1, _id: 0 } },
    ]),
    Payroll.aggregate([
      {
        $group: {
          _id: { year: '$year', month: '$month' },
          totalNet: { $sum: '$netSalary' },
          totalGross: { $sum: { $add: ['$basicSalary', '$allowances', '$bonus'] } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 6 },
    ]),
    Employee.find()
      .populate('department', 'name code')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('employeeId firstName lastName designation status joinDate department'),
    LeaveRequest.find()
      .populate('employee', 'firstName lastName employeeId designation')
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  const presentToday = todayAttendanceAgg
    .filter((r) => ['present', 'late', 'remote', 'half-day'].includes(r._id))
    .reduce((sum, r) => sum + r.count, 0);

  const payrollTrend = payrollTrendAgg
    .reverse()
    .map((item) => ({
      label: `${MONTHS[item._id.month - 1]} ${String(item._id.year).slice(-2)}`,
      net: Math.round(item.totalNet),
      gross: Math.round(item.totalGross),
      count: item.count,
    }));

  const currentMonthPayroll = payrollTrend.length > 0 ? payrollTrend[payrollTrend.length - 1].net : 0;

  res.status(200).json({
    success: true,
    data: {
      kpis: {
        totalEmployees,
        activeEmployees,
        departmentCount,
        pendingLeaves,
        presentToday,
        attendanceRate:
          activeEmployees > 0 ? Math.round((presentToday / activeEmployees) * 100) : 0,
        currentMonthPayroll,
      },
      charts: {
        departmentHeadcount: deptHeadcount,
        todayAttendance: todayAttendanceAgg.map((a) => ({ name: a._id, value: a.count })),
        leaveDistribution: leaveStatusAgg,
        payrollTrend,
      },
      recentEmployees,
      recentLeaves,
    },
  });
});
