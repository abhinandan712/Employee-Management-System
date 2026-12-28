import { useEffect, useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Check, X, Loader2 } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Modal } from '../components/Modal';
import { Badge } from '../components/Badge';
import { formatDate } from '../utils/format';

export const LeavesPage = () => {
  const { user, hasRole } = useAuth();
  const canReview = hasRole('admin', 'hr', 'manager');
  const toast = useToast();

  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const { data } = await api.get('/leaves', { params });
      setRequests(data.data || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load leave requests.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, toast]);

  useEffect(() => { load(); }, [load]);

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      await api.post('/leaves', values);
      toast.success('Leave request submitted.');
      setModalOpen(false);
      reset();
      load();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not submit leave request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReview = async (id, status) => {
    try {
      await api.patch(`/leaves/${id}/review`, { status });
      toast.success(`Leave request ${status}.`);
      load();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Action failed.');
    }
  };

  const handleCancel = async (id) => {
    try {
      await api.patch(`/leaves/${id}/cancel`);
      toast.success('Leave request cancelled.');
      load();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Cancel failed.');
    }
  };

  const balance = user?.employee?.leaveBalance;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Leave Requests</h1>
          <p className="text-sm text-slate-400 mt-1">
            Apply for time off and manage team leave approvals.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>
          {user?.employee && (
            <button onClick={() => setModalOpen(true)} className="btn-primary">
              <Plus className="w-4 h-4" /> Request Leave
            </button>
          )}
        </div>
      </div>

      {balance && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Annual Balance', value: balance.annual, color: 'text-cyan-400' },
            { label: 'Sick Balance', value: balance.sick, color: 'text-emerald-600' },
            { label: 'Casual Balance', value: balance.casual, color: 'text-sky-600' },
          ].map((b) => (
            <div key={b.label} className="card p-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{b.label}</p>
              <p className={`text-2xl font-bold mt-1 ${b.color}`}>{b.value} <span className="text-sm font-normal text-slate-500">days</span></p>
            </div>
          ))}
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-white/[0.04] text-xs uppercase text-slate-400 border-b border-white/10">
              <tr>
                <th className="px-5 py-3 font-semibold">Employee</th>
                <th className="px-5 py-3 font-semibold">Type</th>
                <th className="px-5 py-3 font-semibold">Duration</th>
                <th className="px-5 py-3 font-semibold">Reason</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <Loader2 className="w-6 h-6 animate-spin text-cyan-400 mx-auto" />
                  </td>
                </tr>
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No leave requests found.
                  </td>
                </tr>
              ) : (
                requests.map((l) => (
                  <tr key={l._id} className="hover:bg-cyan-400/15/60">
                    <td className="px-5 py-3">
                      <p className="font-medium text-white">
                        {l.employee ? `${l.employee.firstName} ${l.employee.lastName}` : '—'}
                      </p>
                      <p className="text-xs text-slate-400">{l.employee?.department?.name || l.employee?.employeeId}</p>
                    </td>
                    <td className="px-5 py-3 capitalize text-slate-200 font-medium">{l.leaveType}</td>
                    <td className="px-5 py-3 text-slate-300 whitespace-nowrap">
                      <p>{formatDate(l.startDate)} – {formatDate(l.endDate)}</p>
                      <p className="text-xs text-slate-500">{l.days} day{l.days > 1 ? 's' : ''}</p>
                    </td>
                    <td className="px-5 py-3 text-slate-300 max-w-xs truncate">{l.reason}</td>
                    <td className="px-5 py-3"><Badge value={l.status} /></td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      {l.status === 'pending' && canReview && (
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => handleReview(l._id, 'approved')}
                            className="p-1.5 rounded-lg bg-emerald-400/15 text-emerald-300 hover:bg-emerald-100"
                            title="Approve"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleReview(l._id, 'rejected')}
                            className="p-1.5 rounded-lg bg-rose-400/15 text-rose-300 hover:bg-rose-400/25"
                            title="Reject"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                      {l.status === 'pending' && !canReview && (
                        <button
                          onClick={() => handleCancel(l._id)}
                          className="text-xs font-medium text-rose-400 hover:underline"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Submit Leave Request" size="md">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Leave Type</label>
            <select className="input-field" {...register('leaveType', { required: true })}>
              <option value="annual">Annual Leave</option>
              <option value="sick">Sick Leave</option>
              <option value="casual">Casual Leave</option>
              <option value="unpaid">Unpaid Leave</option>
              <option value="maternity">Maternity Leave</option>
              <option value="paternity">Paternity Leave</option>
            </select>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Start Date</label>
              <input type="date" className="input-field" {...register('startDate', { required: 'Required' })} />
              {errors.startDate && <p className="text-xs text-rose-400 mt-1">{errors.startDate.message}</p>}
            </div>
            <div>
              <label className="label">End Date</label>
              <input type="date" className="input-field" {...register('endDate', { required: 'Required' })} />
              {errors.endDate && <p className="text-xs text-rose-400 mt-1">{errors.endDate.message}</p>}
            </div>
          </div>
          <div>
            <label className="label">Reason</label>
            <textarea rows={3} className="input-field" placeholder="Briefly explain your leave request..." {...register('reason', { required: 'Reason is required' })} />
            {errors.reason && <p className="text-xs text-rose-400 mt-1">{errors.reason.message}</p>}
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Submit Request
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
