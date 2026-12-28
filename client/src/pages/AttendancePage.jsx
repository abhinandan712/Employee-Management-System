import { useEffect, useState, useCallback } from 'react';
import { LogIn, LogOut, Clock, Loader2 } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Badge } from '../components/Badge';
import { formatTime } from '../utils/format';

export const AttendancePage = () => {
  const { user, hasRole } = useAuth();
  const isStaff = hasRole('admin', 'hr', 'manager');
  const toast = useToast();

  const [records, setRecords] = useState([]);
  const [todayRecord, setTodayRecord] = useState(null);
  const [dateFilter, setDateFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 30 };
      if (dateFilter) params.date = dateFilter;
      const [listRes, todayRes] = await Promise.all([
        api.get('/attendance', { params }),
        api.get('/attendance/today'),
      ]);
      setRecords(listRes.data.data || []);
      setTodayRecord(todayRes.data.data);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load attendance.');
    } finally {
      setLoading(false);
    }
  }, [dateFilter, toast]);

  useEffect(() => { load(); }, [load]);

  const handleCheckIn = async (status = 'present') => {
    setActing(true);
    try {
      const { data } = await api.post('/attendance/check-in', { status });
      toast.success(data.message);
      load();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Check-in failed.');
    } finally {
      setActing(false);
    }
  };

  const handleCheckOut = async () => {
    setActing(true);
    try {
      const { data } = await api.post('/attendance/check-out');
      toast.success(data.message);
      load();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Check-out failed.');
    } finally {
      setActing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Attendance Tracking</h1>
          <p className="text-sm text-slate-400 mt-1">
            Daily check-in/out logs and work-hour tracking.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="input-field w-auto"
          />
          {dateFilter && (
            <button onClick={() => setDateFilter('')} className="btn-secondary">Clear</button>
          )}
        </div>
      </div>

      {/* Punch Card */}
      {user?.employee && (
        <div className="card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-cyan-500/10 via-blue-500/5 to-transparent">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 text-white">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                Today · {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </p>
              <div className="flex items-center gap-3 mt-1 text-xs text-slate-300">
                <span>In: <strong>{formatTime(todayRecord?.checkIn)}</strong></span>
                <span>Out: <strong>{formatTime(todayRecord?.checkOut)}</strong></span>
                <span>Hours: <strong>{todayRecord?.workHours ?? 0}h</strong></span>
                {todayRecord?.status && <Badge value={todayRecord.status} />}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!todayRecord?.checkIn ? (
              <>
                <button disabled={acting} onClick={() => handleCheckIn('present')} className="btn-primary">
                  <LogIn className="w-4 h-4" /> Check In (Office)
                </button>
                <button disabled={acting} onClick={() => handleCheckIn('remote')} className="btn-secondary">
                  Remote
                </button>
              </>
            ) : !todayRecord?.checkOut ? (
              <button disabled={acting} onClick={handleCheckOut} className="btn-danger">
                <LogOut className="w-4 h-4" /> Check Out
              </button>
            ) : (
              <span className="text-sm font-medium text-emerald-300 bg-emerald-400/15 border border-emerald-400/30 px-3 py-1.5 rounded-lg">
                Shift completed for today
              </span>
            )}
          </div>
        </div>
      )}

      {/* Attendance Log Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-white/[0.04] text-xs uppercase text-slate-400 border-b border-white/10">
              <tr>
                {isStaff && <th className="px-5 py-3 font-semibold">Employee</th>}
                <th className="px-5 py-3 font-semibold">Date</th>
                <th className="px-5 py-3 font-semibold">Check In</th>
                <th className="px-5 py-3 font-semibold">Check Out</th>
                <th className="px-5 py-3 font-semibold">Work Hours</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <Loader2 className="w-6 h-6 animate-spin text-cyan-400 mx-auto" />
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No attendance records found.
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr key={r._id} className="hover:bg-cyan-400/15/60">
                    {isStaff && (
                      <td className="px-5 py-3">
                        <p className="font-medium text-white">
                          {r.employee ? `${r.employee.firstName} ${r.employee.lastName}` : '—'}
                        </p>
                        <p className="text-xs text-slate-400">{r.employee?.department?.name || r.employee?.employeeId}</p>
                      </td>
                    )}
                    <td className="px-5 py-3 font-mono text-xs text-slate-200">{r.date}</td>
                    <td className="px-5 py-3 text-slate-300">{formatTime(r.checkIn)}</td>
                    <td className="px-5 py-3 text-slate-300">{formatTime(r.checkOut)}</td>
                    <td className="px-5 py-3 font-medium text-slate-100">{r.workHours || 0} hrs</td>
                    <td className="px-5 py-3"><Badge value={r.status} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
