import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Department from './models/Department.js';
import Employee from './models/Employee.js';
import Attendance from './models/Attendance.js';
import LeaveRequest from './models/LeaveRequest.js';
import Payroll from './models/Payroll.js';

const seed = async () => {
  const connected = await connectDB();
  if (!connected) {
    console.error('Set MONGODB_URI in server/.env before running the seed script.');
    process.exit(1);
  }

  console.log('Clearing existing EMS collections...');
  await Promise.all([
    User.deleteMany({}),
    Department.deleteMany({}),
    Employee.deleteMany({}),
    Attendance.deleteMany({}),
    LeaveRequest.deleteMany({}),
    Payroll.deleteMany({}),
  ]);

  console.log('Seeding departments...');
  const departments = await Department.insertMany([
    { name: 'Engineering', code: 'ENG', description: 'Product development, platform & DevOps', location: 'Floor 4, HQ', budget: 950000 },
    { name: 'Human Resources', code: 'HR', description: 'Talent acquisition, culture & payroll', location: 'Floor 2, HQ', budget: 280000 },
    { name: 'Product Design', code: 'DSN', description: 'UX research, UI systems & brand', location: 'Floor 3, HQ', budget: 320000 },
    { name: 'Finance & Legal', code: 'FIN', description: 'Accounting, budgeting & compliance', location: 'Floor 2, HQ', budget: 410000 },
    { name: 'Sales & Growth', code: 'SLS', description: 'Enterprise sales & partnerships', location: 'Floor 5, HQ', budget: 540000 },
  ]);

  const deptByCode = Object.fromEntries(departments.map((d) => [d.code, d._id]));

  console.log('Seeding employees...');
  const employeeSeed = [
    { employeeId: 'EMP-0001', firstName: 'Arjun', lastName: 'Mehta', email: 'admin@ems.io', phone: '+1 555-0101', department: deptByCode.ENG, designation: 'VP of Engineering', employmentType: 'full-time', status: 'active', salary: { basic: 14500, allowances: 2000, deductions: 600 }, location: 'HQ - New York' },
    { employeeId: 'EMP-0002', firstName: 'Priya', lastName: 'Nair', email: 'hr@ems.io', phone: '+1 555-0102', department: deptByCode.HR, designation: 'Head of People Operations', employmentType: 'full-time', status: 'active', salary: { basic: 10500, allowances: 1400, deductions: 450 }, location: 'HQ - New York' },
    { employeeId: 'EMP-0003', firstName: 'Daniel', lastName: 'Kim', email: 'manager@ems.io', phone: '+1 555-0103', department: deptByCode.ENG, designation: 'Engineering Manager', employmentType: 'full-time', status: 'active', salary: { basic: 12000, allowances: 1600, deductions: 500 }, location: 'Remote' },
    { employeeId: 'EMP-0004', firstName: 'Sophia', lastName: 'Lopez', email: 'employee@ems.io', phone: '+1 555-0104', department: deptByCode.ENG, designation: 'Senior Full-Stack Engineer', employmentType: 'full-time', status: 'active', salary: { basic: 9800, allowances: 1200, deductions: 380 }, location: 'Remote' },
    { employeeId: 'EMP-0005', firstName: 'Liam', lastName: 'Patel', email: 'liam.patel@ems.io', phone: '+1 555-0105', department: deptByCode.DSN, designation: 'Lead Product Designer', employmentType: 'full-time', status: 'active', salary: { basic: 9200, allowances: 1100, deductions: 350 }, location: 'HQ - New York' },
    { employeeId: 'EMP-0006', firstName: 'Hannah', lastName: 'Brooks', email: 'hannah.brooks@ems.io', phone: '+1 555-0106', department: deptByCode.FIN, designation: 'Financial Controller', employmentType: 'full-time', status: 'active', salary: { basic: 10200, allowances: 1250, deductions: 420 }, location: 'HQ - New York' },
    { employeeId: 'EMP-0007', firstName: 'Marcus', lastName: 'Chen', email: 'marcus.chen@ems.io', phone: '+1 555-0107', department: deptByCode.SLS, designation: 'Account Executive', employmentType: 'full-time', status: 'active', salary: { basic: 7800, allowances: 1800, deductions: 300 }, location: 'Chicago' },
    { employeeId: 'EMP-0008', firstName: 'Aisha', lastName: 'Rahman', email: 'aisha.rahman@ems.io', phone: '+1 555-0108', department: deptByCode.ENG, designation: 'DevOps Engineer', employmentType: 'full-time', status: 'on-leave', salary: { basic: 9000, allowances: 1000, deductions: 340 }, location: 'Remote' },
    { employeeId: 'EMP-0009', firstName: 'Noah', lastName: 'Williams', email: 'noah.williams@ems.io', phone: '+1 555-0109', department: deptByCode.DSN, designation: 'UI/UX Designer', employmentType: 'contract', status: 'active', salary: { basic: 7200, allowances: 500, deductions: 200 }, location: 'Remote' },
    { employeeId: 'EMP-0010', firstName: 'Elena', lastName: 'Rossi', email: 'elena.rossi@ems.io', phone: '+1 555-0110', department: deptByCode.HR, designation: 'Talent Acquisition Specialist', employmentType: 'full-time', status: 'probation', salary: { basic: 6400, allowances: 700, deductions: 220 }, location: 'HQ - New York' },
  ];

  const employees = await Employee.insertMany(employeeSeed);
  const empByEmail = Object.fromEntries(employees.map((e) => [e.email, e]));

  // Assign department managers
  await Promise.all([
    Department.findByIdAndUpdate(deptByCode.ENG, { manager: empByEmail['admin@ems.io']._id }),
    Department.findByIdAndUpdate(deptByCode.HR, { manager: empByEmail['hr@ems.io']._id }),
    Department.findByIdAndUpdate(deptByCode.DSN, { manager: empByEmail['liam.patel@ems.io']._id }),
    Department.findByIdAndUpdate(deptByCode.FIN, { manager: empByEmail['hannah.brooks@ems.io']._id }),
    Department.findByIdAndUpdate(deptByCode.SLS, { manager: empByEmail['marcus.chen@ems.io']._id }),
  ]);

  console.log('Seeding users...');
  await User.create([
    { name: 'Arjun Mehta', email: 'admin@ems.io', password: 'Password@123', role: 'admin', employee: empByEmail['admin@ems.io']._id },
    { name: 'Priya Nair', email: 'hr@ems.io', password: 'Password@123', role: 'hr', employee: empByEmail['hr@ems.io']._id },
    { name: 'Daniel Kim', email: 'manager@ems.io', password: 'Password@123', role: 'manager', employee: empByEmail['manager@ems.io']._id },
    { name: 'Sophia Lopez', email: 'employee@ems.io', password: 'Password@123', role: 'employee', employee: empByEmail['employee@ems.io']._id },
  ]);

  console.log('Seeding attendance records for today...');
  const today = new Date().toISOString().slice(0, 10);
  const statuses = ['present', 'present', 'remote', 'present', 'late', 'present', 'remote', 'on-leave', 'present', 'present'];
  const attendanceDocs = employees.map((emp, idx) => {
    const status = statuses[idx % statuses.length];
    const isAbsentOrLeave = status === 'on-leave' || status === 'absent';
    return {
      employee: emp._id,
      date: today,
      status,
      checkIn: isAbsentOrLeave ? null : new Date(`${today}T09:${status === 'late' ? '45' : '05'}:00.000Z`),
      checkOut: isAbsentOrLeave ? null : new Date(`${today}T17:30:00.000Z`),
      workHours: isAbsentOrLeave ? 0 : status === 'late' ? 7.75 : 8.42,
    };
  });
  await Attendance.insertMany(attendanceDocs);

  console.log('Seeding leave requests...');
  const now = new Date();
  const addDays = (d, n) => new Date(d.getTime() + n * 86400000);
  await LeaveRequest.insertMany([
    { employee: empByEmail['employee@ems.io']._id, leaveType: 'annual', startDate: addDays(now, 5), endDate: addDays(now, 7), days: 3, reason: 'Family vacation planned for the long weekend', status: 'pending' },
    { employee: empByEmail['liam.patel@ems.io']._id, leaveType: 'sick', startDate: addDays(now, -2), endDate: addDays(now, -1), days: 2, reason: 'Seasonal flu recovery', status: 'approved' },
    { employee: empByEmail['aisha.rahman@ems.io']._id, leaveType: 'annual', startDate: addDays(now, -1), endDate: addDays(now, 3), days: 5, reason: 'Personal travel abroad', status: 'approved' },
    { employee: empByEmail['marcus.chen@ems.io']._id, leaveType: 'casual', startDate: addDays(now, 8), endDate: addDays(now, 8), days: 1, reason: 'Home maintenance appointment', status: 'pending' },
    { employee: empByEmail['noah.williams@ems.io']._id, leaveType: 'unpaid', startDate: addDays(now, 14), endDate: addDays(now, 16), days: 3, reason: 'Attending a conference workshop', status: 'rejected', reviewComment: 'Sprint release window conflict' },
  ]);

  console.log('Seeding payroll history (last 4 months)...');
  const payrollDocs = [];
  for (let offset = 3; offset >= 0; offset -= 1) {
    const dt = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const month = dt.getMonth() + 1;
    const year = dt.getFullYear();

    for (const emp of employees) {
      const basicSalary = emp.salary.basic;
      const allowances = emp.salary.allowances;
      const deductions = emp.salary.deductions;
      const bonus = offset === 1 && emp.department.equals(deptByCode.SLS) ? 1200 : 0;
      const tax = Number(((basicSalary + allowances + bonus) * 0.1).toFixed(2));
      const netSalary = Math.max(0, Number((basicSalary + allowances + bonus - deductions - tax).toFixed(2)));
      payrollDocs.push({
        employee: emp._id,
        month,
        year,
        basicSalary,
        allowances,
        bonus,
        deductions,
        tax,
        netSalary,
        status: offset === 0 ? 'processed' : 'paid',
        paidAt: offset === 0 ? null : new Date(year, month - 1, 28),
      });
    }
  }
  await Payroll.insertMany(payrollDocs);

  console.log('\nSeed complete! Demo accounts (Password: Password@123):');
  console.log('  Admin:    admin@ems.io');
  console.log('  HR:       hr@ems.io');
  console.log('  Manager:  manager@ems.io');
  console.log('  Employee: employee@ems.io');

  await mongoose.connection.close();
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
