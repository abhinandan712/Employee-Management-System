import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Briefcase, Lock, Loader2, ArrowLeft } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const ResetPasswordPage = () => {
  const { token } = useParams();
  const { refreshUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const onSubmit = async ({ newPassword }) => {
    setSubmitting(true);
    try {
      const { data } = await api.post(`/auth/reset-password/${token}`, { newPassword });
      await refreshUser();
      toast.success(data.message || 'Password reset successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Reset link is invalid or expired.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      <div className="w-full max-w-md rounded-3xl bg-neutral-950/80 backdrop-blur-xl border border-white/15 shadow-[0_24px_70px_-15px_rgba(0,0,0,0.9)] p-8 animate-page-in text-white">
        <Link to="/" className="flex items-center gap-2.5 mb-6">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white shadow-[0_0_20px_rgba(34,211,238,0.45)]">
            <Briefcase className="w-4 h-4" />
          </div>
          <span className="text-lg font-bold text-white tracking-tight">EMS</span>
        </Link>

        <h2 className="text-2xl font-bold text-white">Reset your password</h2>
        <p className="text-sm text-slate-400 mt-1 mb-6">
          Choose a strong new password (at least 8 characters) to regain access to your account.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">New Password</label>
            <div className="relative group">
              <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-cyan-400 transition absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                placeholder="At least 8 characters"
                className="input-field pl-10"
                {...register('newPassword', {
                  required: 'New password is required',
                  minLength: { value: 8, message: 'Minimum 8 characters' },
                })}
              />
            </div>
            {errors.newPassword && (
              <p className="text-xs text-rose-400 mt-1">{errors.newPassword.message}</p>
            )}
          </div>

          <div>
            <label className="label">Confirm New Password</label>
            <div className="relative group">
              <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-cyan-400 transition absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                placeholder="Re-enter new password"
                className="input-field pl-10"
                {...register('confirmPassword', {
                  validate: (val) => val === watch('newPassword') || 'Passwords do not match',
                })}
              />
            </div>
            {errors.confirmPassword && (
              <p className="text-xs text-rose-400 mt-1">{errors.confirmPassword.message}</p>
            )}
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5 mt-2">
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {submitting ? 'Resetting password...' : 'Reset password'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-400 mt-6">
          <Link
            to="/login"
            className="text-cyan-400 font-semibold hover:underline inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
};
