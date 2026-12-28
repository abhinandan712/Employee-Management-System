import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LandingPage = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col justify-between relative overflow-hidden text-white">
      {/* Subtle Ambient Header */}
      <header className="relative z-10 flex items-center justify-between px-6 sm:px-10 py-5">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white shadow-[0_0_20px_rgba(34,211,238,0.45)]">
            <Briefcase className="w-4 h-4" />
          </span>
          <span className="text-base font-bold tracking-tight text-white/95">EMS</span>
        </Link>
        {user && (
          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="hidden sm:inline-flex items-center px-4 py-1.5 rounded-full text-xs font-semibold text-white/90 border border-white/20 hover:bg-white/10 transition"
            >
              Open Dashboard
            </Link>
          </div>
        )}
      </header>

      {/* Centered Hero */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 -mt-12 animate-page-in">
        <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.08] bg-gradient-to-r from-white via-sky-200 to-violet-400 bg-clip-text text-transparent drop-shadow-[0_4px_24px_rgba(125,211,252,0.18)]">
          Employee Management
        </h1>

        <p className="mt-5 text-base sm:text-lg text-slate-200/85 max-w-xl font-normal leading-relaxed">
          Driving Enterprise Growth with Smart HR, Attendance &amp; Payroll.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/register"
            className="inline-flex items-center justify-center px-7 py-3 rounded-full text-sm font-semibold text-white/95 border border-white/25 bg-white/[0.04] backdrop-blur-sm hover:bg-white/10 hover:border-white/40 active:scale-[0.98] transition-all duration-200"
          >
            Create Account
          </Link>
        </div>
      </main>

      <footer className="relative z-10 text-center py-5 text-xs text-slate-400/70">
        © {new Date().getFullYear()} EMS · Click anywhere to interact with the constellation
      </footer>
    </div>
  );
};
