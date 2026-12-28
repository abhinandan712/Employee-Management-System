import { useEffect, useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { Building2, Plus, Users, MapPin, DollarSign, Pencil, Trash2, Loader2 } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Modal } from '../components/Modal';
import { Badge } from '../components/Badge';
import { formatCurrency, getInitials } from '../utils/format';

export const DepartmentsPage = () => {
  const { hasRole } = useAuth();
  const canManage = hasRole('admin', 'hr');
  const canDelete = hasRole('admin');
  const toast = useToast();

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [selectedDept, setSelectedDept] = useState(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/departments');
      setDepartments(data.data || []);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load departments.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => {
    setEditing(null);
    reset({ name: '', code: '', description: '', location: 'HQ', budget: 250000, status: 'active' });
    setModalOpen(true);
  };

  const openEdit = (dept) => {
    setEditing(dept);
    reset({
      name: dept.name,
      code: dept.code,
      description: dept.description || '',
      location: dept.location || '',
      budget: dept.budget || 0,
      status: dept.status || 'active',
    });
    setModalOpen(true);
  };

  const onSubmit = async (values) => {
    setSaving(true);
    try {
      const payload = { ...values, budget: Number(values.budget) || 0 };
      if (editing) {
        await api.put(`/departments/${editing._id}`, payload);
        toast.success('Department updated.');
      } else {
        await api.post('/departments', payload);
        toast.success('Department created.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to save department.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (dept) => {
    if (!window.confirm(`Delete department "${dept.name}"?`)) return;
    try {
      await api.delete(`/departments/${dept._id}`);
      toast.success('Department deleted.');
      load();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Cannot delete department.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Departments</h1>
          <p className="text-sm text-slate-400 mt-1">
            Organizational units, budgets, and team headcount.
          </p>
        </div>
        {canManage && (
          <button onClick={openAdd} className="btn-primary">
            <Plus className="w-4 h-4" /> New Department
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-7 h-7 animate-spin text-cyan-400" />
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {departments.map((dept) => (
            <div key={dept._id} className="card p-5 flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-cyan-400/15 text-cyan-400">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{dept.name}</h3>
                      <span className="text-xs font-mono text-slate-400">{dept.code}</span>
                    </div>
                  </div>
                  <Badge value={dept.status} />
                </div>
                <p className="text-sm text-slate-300 line-clamp-2 mb-4">
                  {dept.description || 'No description provided.'}
                </p>
                <div className="space-y-2 text-xs text-slate-300">
                  <button
                    type="button"
                    onClick={() => setSelectedDept(dept)}
                    className="flex items-center gap-2 text-left text-cyan-400 hover:text-amber-800 hover:underline font-medium transition"
                    title="Click to view active employees"
                  >
                    <Users className="w-3.5 h-3.5 text-cyan-400" />
                    <span><strong>{dept.employeeCount ?? 0}</strong> active employees</span>
                  </button>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    <span>{dept.location || 'Headquarters'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-3.5 h-3.5 text-slate-500" />
                    <span>Annual Budget: <strong className="text-slate-100">{formatCurrency(dept.budget)}</strong></span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between">
                <span className="text-xs text-slate-400 truncate">
                  Lead: {dept.manager ? `${dept.manager.firstName} ${dept.manager.lastName}` : 'Unassigned'}
                </span>
                {canManage && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEdit(dept)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-cyan-400/15"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    {canDelete && (
                      <button
                        onClick={() => handleDelete(dept)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-400/15"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Department' : 'Create Department'}
        size="md"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="label">Department Name</label>
              <input className="input-field" {...register('name', { required: 'Required' })} />
              {errors.name && <p className="text-xs text-rose-400 mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <label className="label">Code</label>
              <input className="input-field uppercase" placeholder="ENG" {...register('code', { required: 'Required' })} />
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea rows={3} className="input-field" {...register('description')} />
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="label">Location</label>
              <input className="input-field" {...register('location')} />
            </div>
            <div>
              <label className="label">Annual Budget ($)</label>
              <input type="number" className="input-field" {...register('budget')} />
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input-field" {...register('status')}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-4 border-t border-white/10">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {editing ? 'Save Changes' : 'Create Department'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(selectedDept)}
        onClose={() => setSelectedDept(null)}
        title={selectedDept ? `${selectedDept.name} — Active Employees` : 'Active Employees'}
        subtitle={
          selectedDept
            ? `${selectedDept.activeEmployees?.length || 0} active employee(s) in ${selectedDept.code}`
            : ''
        }
        size="md"
      >
        {selectedDept?.activeEmployees?.length ? (
          <div className="divide-y divide-white/10">
            {selectedDept.activeEmployees.map((emp) => (
              <div key={emp._id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-full bg-cyan-400/15 text-cyan-400 ring-1 ring-inset ring-cyan-400/25 flex items-center justify-center text-xs font-bold shrink-0">
                    {getInitials(`${emp.firstName} ${emp.lastName}`)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      {emp.firstName} {emp.lastName}
                    </p>
                    <p className="text-xs text-slate-400 truncate">
                      {emp.designation} · {emp.employeeId}
                    </p>
                  </div>
                </div>
                <Badge value={emp.status} />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400 py-8 text-center">
            No active employees currently assigned to this department.
          </p>
        )}
      </Modal>
    </div>
  );
};
