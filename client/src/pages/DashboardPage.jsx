import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Building2,
  CalendarCheck,
  CalendarClock,
  Wallet,
  Loader2,
  ArrowRight,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { StatCard } from '../components/StatCard';
import { Badge } from '../components/Badge';
import { formatCurrency, formatDate } from '../utils/format';

const PIE_COLORS = ['#38bdf8', '#10b981', '#eab308', '#38bdf8', '#f97316', '#f43f5e'];

export const DashboardPage = () => {
  const { user, hasRole } = useAuth();
  const isStaff = hasRole('admin', 'hr', 'manager');
  const [stats, setStats] = useState(null);
  const [todayAtt, setTodayAtt] = useState(null);
  const [myLeaves, setMyLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        if (isStaff) {
          const { data } = await api.get('/dashboard/stats');
          setStats(data.data);
        } else {
          const [attRes, leavesRes] = await Promise.all([
            api.get('/attendance/today'),
            api.get('/leaves?limit=5'),
          ]);
          setTodayAtt(attRes.data.data);
          setMyLeaves(leavesRes.data.data || []);
        }
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [isStaff]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-7 h-7 animate-spin text-cyan-400" />
      </div>
    );
  }

  // Self-service Employee Dashboard
  if (!isStaff) {
    const balance = user?.employee?.leaveBalance || { annual: 0, sick: 0, casual: 0 };
    return (
      <div className="space-y-6">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-neutral-950/90 via-slate-900/90 to-indigo-950/85 p-6 text-white shadow-lg border border-white/15">
          <div className="animate-aurora absolute -right-10 -top-10 w-48 h-48 rounded-full bg-cyan-400/20 blur-2xl" />
          <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
              <h1 className="text-2xl font-bold mt-1">Hello, {user?.name}</h1>
              <p className="text-sm text-slate-300 mt-1">
                {user?.employee
                  ? `${user.employee.designation} · ${user.employee.department?.name || 'General'} · ${user.employee.employeeId}`
                  : 'Employee Self-Service Portal'}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link to="/attendance" className="btn-primary">
                Attendance
              </Link>
              <Link to="/leaves" className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-semibold bg-white/10 text-white border border-white/20 hover:bg-white/20 transition">
                Request Leave
              </Link>
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Today's Status"
            value={todayAtt ? todayAtt.status.replace('-', ' ') : 'Not checked in'}
            subtitle={todayAtt?.workHours ? `${todayAtt.workHours} hrs logged` : 'Go to Attendance to punch in'}
            icon={Clock}
            accent="indigo"
          />
          <StatCard title="Annual Leave" value={`${balance.annual} days`} subtitle="Available balance" icon={CalendarClock} accent="emerald" />
          <StatCard title="Sick Leave" value={`${balance.sick} days`} subtitle="Available balance" icon={CalendarCheck} accent="sky" />
          <StatCard title="Casual Leave" value={`${balance.casual} days`} subtitle="Available balance" icon={Users} accent="violet" />
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-white">Recent Leave Requests</h2>
            <Link to="/leaves" className="text-sm text-cyan-400 font-medium inline-flex items-center gap-1 hover:underline">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {myLeaves.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">No leave requests submitted yet.</p>
          ) : (
            <div className="divide-y divide-white/10">
              {myLeaves.map((leave) => (
                <div key={leave._id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-white capitalize">{leave.leaveType} Leave ({leave.days} day{leave.days > 1 ? 's' : ''})</p>
                    <p className="text-xs text-slate-400">
                      {formatDate(leave.startDate)} – {formatDate(leave.endDate)}
                    </p>
                  </div>
                  <Badge value={leave.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  const kpis = stats?.kpis || {};
  const charts = stats?.charts || {};

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-neutral-950/90 via-slate-900/90 to-indigo-950/85 p-6 text-white shadow-lg border border-white/15">
        <div className="animate-aurora absolute -right-12 -top-12 w-56 h-56 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="animate-aurora-slow absolute left-1/3 -bottom-16 w-56 h-56 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
            <h1 className="text-2xl font-bold mt-1 tracking-tight">HR Analytics Dashboard</h1>
            <p className="text-sm text-slate-300 mt-1">
              Real-time overview of workforce headcount, attendance, leaves, and payroll.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link to="/employees" className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-semibold bg-white/10 text-white border border-white/20 hover:bg-white/20 transition">
              Manage Employees
            </Link>
            <Link to="/payroll" className="btn-primary">
              Payroll Center
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Employees"
          value={kpis.totalEmployees ?? 0}
          subtitle={`${kpis.activeEmployees ?? 0} currently active`}
          icon={Users}
          accent="indigo"
        />
        <StatCard
          title="Attendance Today"
          value={`${kpis.attendanceRate ?? 0}%`}
          subtitle={`${kpis.presentToday ?? 0} of ${kpis.activeEmployees ?? 0} checked in`}
          icon={CalendarCheck}
          accent="emerald"
        />
        <StatCard
          title="Pending Leaves"
          value={kpis.pendingLeaves ?? 0}
          subtitle={`${kpis.departmentCount ?? 0} active departments`}
          icon={CalendarClock}
          accent="amber"
        />
        <StatCard
          title="Latest Payroll"
          value={formatCurrency(kpis.currentMonthPayroll)}
          subtitle="Net monthly payout"
          icon={Wallet}
          accent="sky"
        />
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="card p-5 lg:col-span-2">
          <h2 className="text-base font-semibold text-white mb-1">Payroll Trend</h2>
          <p className="text-xs text-slate-400 mb-4">Gross vs. net monthly disbursements</p>
          <div className="h-72">
            {charts.payrollTrend?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={charts.payrollTrend}>
                  <defs>
                    <linearGradient id="grossFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="netFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" strokeOpacity={0.6} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                  <Tooltip formatter={(val) => formatCurrency(val)} />
                  <Legend />
                  <Area type="monotone" dataKey="gross" name="Gross Payroll" stroke="#38bdf8" fill="url(#grossFill)" strokeWidth={2.5} />
                  <Area type="monotone" dataKey="net" name="Net Payroll" stroke="#10b981" fill="url(#netFill)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-500">
                No payroll data recorded yet
              </div>
            )}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="text-base font-semibold text-white mb-1">Today&apos;s Attendance</h2>
          <p className="text-xs text-slate-400 mb-4">Breakdown by status</p>
          <div className="h-72">
            {charts.todayAttendance?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.todayAttendance}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={88}
                    paddingAngle={3}
                  >
                    {charts.todayAttendance.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-500">
                No check-ins recorded today
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Department Headcount + Recent Tables */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="card p-5">
          <h2 className="text-base font-semibold text-white mb-1">Headcount by Department</h2>
          <p className="text-xs text-slate-400 mb-4">Active employee distribution</p>
          <div className="h-64">
            {charts.departmentHeadcount?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.departmentHeadcount}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" strokeOpacity={0.6} />
                  <XAxis dataKey="code" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <Tooltip />
                  <Bar dataKey="employees" name="Employees" fill="#38bdf8" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-500">
                No departments yet
              </div>
            )}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-white">Recent Leave Requests</h2>
              <p className="text-xs text-slate-400">Latest submissions across teams</p>
            </div>
            <Link to="/leaves" className="text-xs font-semibold text-cyan-400 hover:underline">
              View all
            </Link>
          </div>
          <div className="divide-y divide-white/10">
            {stats?.recentLeaves?.length ? (
              stats.recentLeaves.map((leave) => (
                <div key={leave._id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {leave.employee ? `${leave.employee.firstName} ${leave.employee.lastName}` : 'Unknown'}
                    </p>
                    <p className="text-xs text-slate-400 capitalize">
                      {leave.leaveType} · {leave.days}d · {formatDate(leave.startDate)}
                    </p>
                  </div>
                  <Badge value={leave.status} />
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500 py-8 text-center">No recent leave requests</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Employees */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">Recently Added Employees</h2>
          <Link to="/employees" className="text-xs font-semibold text-cyan-400 hover:underline flex items-center gap-1">
            Directory <Building2 className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-white/[0.04] text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-3 font-semibold">Employee</th>
                <th className="px-5 py-3 font-semibold">ID</th>
                <th className="px-5 py-3 font-semibold">Department</th>
                <th className="px-5 py-3 font-semibold">Joined</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {stats?.recentEmployees?.map((emp) => (
                <tr key={emp._id} className="hover:bg-cyan-400/15/60">
                  <td className="px-5 py-3">
                    <p className="font-medium text-white">{emp.firstName} {emp.lastName}</p>
                    <p className="text-xs text-slate-400">{emp.designation}</p>
                  </td>
                  <td className="px-5 py-3 text-slate-300 font-mono text-xs">{emp.employeeId}</td>
                  <td className="px-5 py-3 text-slate-300">{emp.department?.name || '—'}</td>
                  <td className="px-5 py-3 text-slate-300">{formatDate(emp.joinDate)}</td>
                  <td className="px-5 py-3"><Badge value={emp.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
