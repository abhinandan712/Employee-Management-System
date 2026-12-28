import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Shield, Loader2 } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Badge } from '../components/Badge';
import { getInitials } from '../utils/format';

export const SettingsPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm();

  const onSubmit = async ({ currentPassword, newPassword }) => {
    setSaving(true);
    try {
      const { data } = await api.patch('/auth/password', { currentPassword, newPassword });
      toast.success(data.message);
      reset();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to update password.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Account Settings</h1>
        <p className="text-sm text-slate-400 mt-1">Manage your profile information and account security.</p>
      </div>

      <div className="card p-6 flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 text-white flex items-center justify-center text-xl font-bold shrink-0">
          {getInitials(user?.name)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-lg font-bold text-white">{user?.name}</h2>
            <Badge value={user?.role} />
          </div>
          <p className="text-sm text-slate-400 mt-0.5">{user?.email}</p>
          {user?.employee && (
            <p className="text-xs text-slate-500 mt-1">
              {user.employee.employeeId} · {user.employee.designation} · {user.employee.department?.name || '—'}
            </p>
          )}
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-2.5 mb-5">
          <Shield className="w-5 h-5 text-cyan-400" />
          <h3 className="text-base font-semibold text-white">Change Password</h3>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-md">
          <div>
            <label className="label">Current Password</label>
            <input type="password" className="input-field" {...register('currentPassword', { required: 'Required' })} />
            {errors.currentPassword && <p className="text-xs text-rose-400 mt-1">{errors.currentPassword.message}</p>}
          </div>
          <div>
            <label className="label">New Password</label>
            <input
              type="password"
              className="input-field"
              {...register('newPassword', {
                required: 'Required',
                minLength: { value: 8, message: 'At least 8 characters' },
              })}
            />
            {errors.newPassword && <p className="text-xs text-rose-400 mt-1">{errors.newPassword.message}</p>}
          </div>
          <div>
            <label className="label">Confirm New Password</label>
            <input
              type="password"
              className="input-field"
              {...register('confirmPassword', {
                validate: (v) => v === watch('newPassword') || 'Passwords do not match',
              })}
            />
            {errors.confirmPassword && <p className="text-xs text-rose-400 mt-1">{errors.confirmPassword.message}</p>}
          </div>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
};
