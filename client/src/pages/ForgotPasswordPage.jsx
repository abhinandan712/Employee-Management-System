import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Briefcase, Mail, Loader2, ArrowLeft, CheckCircle2, ExternalLink } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';

export const ForgotPasswordPage = () => {
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [sentInfo, setSentInfo] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { email: '' } });

  const onSubmit = async ({ email }) => {
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setSentInfo({
        message: data.message,
        resetUrl: data.data?.resetUrl || null,
        expiresInMinutes: data.data?.expiresInMinutes || 15,
      });
      toast.success('Reset instructions generated.');
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not process request.');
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

        {sentInfo ? (
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/30 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Check your reset link</h2>
              <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">{sentInfo.message}</p>
            </div>

            {sentInfo.resetUrl && (
              <div className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 p-4 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-cyan-300">
                  Development Reset Link (expires in {sentInfo.expiresInMinutes} min)
                </p>
                <p className="text-xs text-slate-300 break-all font-mono">{sentInfo.resetUrl}</p>
                <Link
                  to={new URL(sentInfo.resetUrl).pathname}
                  className="btn-primary w-full mt-2"
                >
                  Open Reset Password Page
                  <ExternalLink className="w-4 h-4" />
                </Link>
              </div>
            )}

            <div className="pt-2 flex flex-col gap-2">
              <button type="button" onClick={() => setSentInfo(null)} className="btn-secondary w-full">
                Try another email
              </button>
              <Link
                to="/login"
                className="text-center text-sm text-cyan-400 font-semibold hover:underline inline-flex items-center justify-center gap-1.5 py-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to sign in
              </Link>
            </div>
          </div>
        ) : (
          <>
            <h2 className="text-2xl font-bold text-white">Forgot your password?</h2>
            <p className="text-sm text-slate-400 mt-1 mb-6">
              Enter your work email and we&apos;ll generate a secure password reset link valid for
              15 minutes.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
                  <p className="text-xs text-rose-400 mt-1">{errors.email.message}</p>
                )}
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {submitting ? 'Generating link...' : 'Send reset link'}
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
          </>
        )}
      </div>
    </div>
  );
};
