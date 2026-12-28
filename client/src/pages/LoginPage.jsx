import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Briefcase, Lock, Mail, Loader2, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@ems.io', dot: 'bg-cyan-400' },
  { label: 'HR Manager', email: 'hr@ems.io', dot: 'bg-violet-400' },
  { label: 'Manager', email: 'manager@ems.io', dot: 'bg-sky-400' },
  { label: 'Employee', email: 'employee@ems.io', dot: 'bg-emerald-400' },
];

export const LoginPage = () => {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedDemo, setSelectedDemo] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({ defaultValues: { email: '', password: '' } });

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      await login(values);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email) => {
    setSelectedDemo(email);
    setValue('email', email, { shouldValidate: true });
    setValue('password', 'Password@123', { shouldValidate: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      <div className="relative w-full max-w-md animate-page-in">
        <Link to="/" className="flex items-center gap-2.5 mb-5 justify-center">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white shadow-[0_0_24px_rgba(34,211,238,0.45)]">
            <Briefcase className="w-5 h-5" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">EMS</span>
        </Link>

        <div className="rounded-3xl bg-neutral-950/80 backdrop-blur-xl border border-white/15 shadow-[0_24px_70px_-15px_rgba(0,0,0,0.9)] p-6 sm:p-7 text-white">
          <div className="mb-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-white/10 text-cyan-300 ring-1 ring-inset ring-cyan-400/25 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              Secure Portal
            </span>
            <h2 className="text-2xl font-bold text-white tracking-tight">Welcome back</h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Sign in with your work credentials to continue.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            <div>
              <label className="label">Work Email</label>
              <div className="relative group">
                <Mail className="w-4 h-4 text-slate-400 group-focus-within:text-cyan-400 transition absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder="you@company.com"
                  className="input-field pl-10"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
                  })}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-rose-400 mt-1.5 font-medium">{errors.email.message}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="label mb-0">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 hover:underline transition"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative group">
                <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-cyan-400 transition absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  className="input-field pl-10 pr-10"
                  {...register('password', { required: 'Password is required' })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-rose-400 mt-1.5 font-medium">{errors.password.message}</p>
              )}
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5 mt-1">
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ArrowRight className="w-4 h-4 order-last" />
              )}
              {submitting ? 'Signing in...' : 'Sign in to workspace'}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-white/10">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Demo accounts
              </p>
              <span className="text-[11px] font-mono text-cyan-300 bg-white/10 px-2 py-0.5 rounded-md">
                Password@123
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acct) => {
                const isActive = selectedDemo === acct.email;
                return (
                  <button
                    key={acct.email}
                    type="button"
                    onClick={() => fillDemo(acct.email)}
                    className={`text-left px-2.5 py-2 rounded-xl border transition-all duration-150 ${
                      isActive
                        ? 'border-cyan-400/70 bg-cyan-400/15 ring-1 ring-cyan-400/40'
                        : 'border-white/10 bg-white/[0.04] hover:border-cyan-400/40 hover:bg-white/[0.08]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                      <span className={`w-1.5 h-1.5 rounded-full ${acct.dot}`} />
                      {acct.label}
                    </span>
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">{acct.email}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-center text-xs sm:text-sm text-slate-400 mt-4">
            New to EMS?{' '}
            <Link to="/register" className="text-cyan-400 font-semibold hover:text-cyan-300 hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
