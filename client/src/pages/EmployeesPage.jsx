import { useEffect, useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Search, Pencil, Trash2, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Modal } from '../components/Modal';
import { Badge } from '../components/Badge';
import { formatCurrency, formatDate } from '../utils/format';

export const EmployeesPage = () => {
  const { hasRole } = useAuth();
  const canManage = hasRole('admin', 'hr');
  const canDelete = hasRole('admin');
  const toast = useToast();

  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const fetchDepartments = useCallback(async () => {
    try {
      const { data } = await api.get('/departments');
      setDepartments(data.data || []);
    } catch {
      // silent
    }
  }, []);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search.trim()) params.search = search.trim();
      if (deptFilter) params.department = deptFilter;
      if (statusFilter) params.status = statusFilter;

      const { data } = await api.get('/employees', { params });
      setEmployees(data.data || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load employees.');
    } finally {
      setLoading(false);
    }
  }, [page, search, deptFilter, statusFilter, toast]);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const openAdd = () => {
    setEditing(null);
    reset({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      department: departments[0]?._id || '',
      designation: '',
      employmentType: 'full-time',
      status: 'active',
      location: 'HQ - New York',
      joinDate: new Date().toISOString().slice(0, 10),
      basicSalary: 6000,
      allowances: 800,
      deductions: 250,
    });
    setModalOpen(true);
  };

  const openEdit = (emp) => {
    setEditing(emp);
    reset({
      firstName: emp.firstName,
      lastName: emp.lastName,
      email: emp.email,
      phone: emp.phone || '',
      department: emp.department?._id || emp.department || '',
      designation: emp.designation,
      employmentType: emp.employmentType,
      status: emp.status,
      location: emp.location || '',
      joinDate: emp.joinDate ? emp.joinDate.slice(0, 10) : '',
      basicSalary: emp.salary?.basic ?? 0,
      allowances: emp.salary?.allowances ?? 0,
      deductions: emp.salary?.deductions ?? 0,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    setSaving(true);
    const payload = {
      firstName: values.firstName,
      lastName: values.lastName,
      email: values.email,
      phone: values.phone,
      department: values.department,
      designation: values.designation,
      employmentType: values.employmentType,
      status: values.status,
      location: values.location,
      joinDate: values.joinDate,
      salary: {
        basic: Number(values.basicSalary) || 0,
        allowances: Number(values.allowances) || 0,
        deductions: Number(values.deductions) || 0,
      },
    };

    try {
      if (editing) {
        await api.put(`/employees/${editing._id}`, payload);
        toast.success('Employee updated successfully.');
      } else {
        await api.post('/employees', payload);
        toast.success('Employee added successfully.');
      }
      setModalOpen(false);
      fetchEmployees();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to save employee.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (emp) => {
    if (!window.confirm(`Delete ${emp.firstName} ${emp.lastName} (${emp.employeeId})?`)) return;
    try {
      await api.delete(`/employees/${emp._id}`);
      toast.success('Employee deleted.');
      fetchEmployees();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to delete employee.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Employee Directory</h1>
          <p className="text-sm text-slate-400 mt-1">
            {pagination.total} total employee record{pagination.total === 1 ? '' : 's'}
          </p>
        </div>
        {canManage && (
          <button onClick={openAdd} className="btn-primary">
            <Plus className="w-4 h-4" /> Add Employee
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card p-4 grid sm:grid-cols-4 gap-3">
        <div className="relative sm:col-span-2">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name, ID, email, or designation..."
            className="input-field pl-9"
          />
        </div>
        <select
          value={deptFilter}
          onChange={(e) => { setDeptFilter(e.target.value); setPage(1); }}
          className="input-field"
        >
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d._id} value={d._id}>{d.name}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="input-field"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="on-leave">On Leave</option>
          <option value="probation">Probation</option>
          <option value="terminated">Terminated</option>
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-white/[0.04] text-xs uppercase text-slate-400 border-b border-white/10">
              <tr>
                <th className="px-5 py-3 font-semibold">Employee</th>
                <th className="px-5 py-3 font-semibold">ID</th>
                <th className="px-5 py-3 font-semibold">Department</th>
                <th className="px-5 py-3 font-semibold">Base Salary</th>
                <th className="px-5 py-3 font-semibold">Joined</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                {canManage && <th className="px-5 py-3 font-semibold text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center">
                    <Loader2 className="w-6 h-6 animate-spin text-cyan-400 mx-auto" />
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No employees found matching your filters.
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp._id} className="hover:bg-cyan-400/15/60">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-white">{emp.firstName} {emp.lastName}</p>
                      <p className="text-xs text-slate-400">{emp.designation} · {emp.email}</p>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-300">{emp.employeeId}</td>
                    <td className="px-5 py-3 text-slate-300">{emp.department?.name || '—'}</td>
                    <td className="px-5 py-3 text-slate-200 font-medium">
                      {formatCurrency(emp.salary?.basic)}
                    </td>
                    <td className="px-5 py-3 text-slate-300">{formatDate(emp.joinDate)}</td>
                    <td className="px-5 py-3"><Badge value={emp.status} /></td>
                    {canManage && (
                      <td className="px-5 py-3 text-right whitespace-nowrap">
                        <button
                          onClick={() => openEdit(emp)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-cyan-400/15 transition mr-1"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {canDelete && (
                          <button
                            onClick={() => handleDelete(emp)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-400/15 transition"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="px-5 py-3 border-t border-white/10 flex items-center justify-between text-sm text-slate-300">
            <span>
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="btn-secondary px-2.5 py-1.5"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                disabled={page >= pagination.totalPages}
                className="btn-secondary px-2.5 py-1.5"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Employee' : 'Add New Employee'}
        subtitle="Manage personal, organizational, and compensation details."
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">First Name</label>
              <input className="input-field" {...register('firstName', { required: 'Required' })} />
              {errors.firstName && <p className="text-xs text-rose-400 mt-1">{errors.firstName.message}</p>}
            </div>
            <div>
              <label className="label">Last Name</label>
              <input className="input-field" {...register('lastName', { required: 'Required' })} />
              {errors.lastName && <p className="text-xs text-rose-400 mt-1">{errors.lastName.message}</p>}
            </div>
            <div>
              <label className="label">Work Email</label>
              <input type="email" className="input-field" {...register('email', { required: 'Required' })} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input-field" {...register('phone')} />
            </div>
            <div>
              <label className="label">Department</label>
              <select className="input-field" {...register('department', { required: 'Required' })}>
                <option value="">Select department</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Designation</label>
              <input className="input-field" {...register('designation', { required: 'Required' })} />
            </div>
            <div>
              <label className="label">Employment Type</label>
              <select className="input-field" {...register('employmentType')}>
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="contract">Contract</option>
                <option value="intern">Intern</option>
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input-field" {...register('status')}>
                <option value="active">Active</option>
                <option value="probation">Probation</option>
                <option value="on-leave">On Leave</option>
                <option value="terminated">Terminated</option>
              </select>
            </div>
            <div>
              <label className="label">Join Date</label>
              <input type="date" className="input-field" {...register('joinDate')} />
            </div>
            <div>
              <label className="label">Location</label>
              <input className="input-field" {...register('location')} />
            </div>
          </div>

          <div className="pt-2 border-t border-white/10">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-3">
              Monthly Compensation ($)
            </p>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="label">Basic Salary</label>
                <input type="number" step="0.01" className="input-field" {...register('basicSalary')} />
              </div>
              <div>
                <label className="label">Allowances</label>
                <input type="number" step="0.01" className="input-field" {...register('allowances')} />
              </div>
              <div>
                <label className="label">Deductions</label>
                <input type="number" step="0.01" className="input-field" {...register('deductions')} />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-white/10">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {editing ? 'Update Employee' : 'Add Employee'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
