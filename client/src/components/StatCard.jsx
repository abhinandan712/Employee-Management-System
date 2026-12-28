export const StatCard = ({ title, value, subtitle, icon: Icon, accent = 'indigo' }) => {
  const accents = {
    indigo: {
      icon: 'bg-cyan-400/15 text-cyan-300 ring-cyan-400/25',
      bar: 'from-cyan-400 to-blue-500',
    },
    emerald: {
      icon: 'bg-emerald-400/15 text-emerald-300 ring-emerald-400/25',
      bar: 'from-emerald-400 to-teal-500',
    },
    amber: {
      icon: 'bg-amber-400/15 text-amber-300 ring-amber-400/25',
      bar: 'from-amber-400 to-orange-500',
    },
    sky: {
      icon: 'bg-sky-400/15 text-sky-300 ring-sky-400/25',
      bar: 'from-sky-400 to-indigo-500',
    },
    violet: {
      icon: 'bg-violet-400/15 text-violet-300 ring-violet-400/25',
      bar: 'from-violet-400 to-fuchsia-500',
    },
    rose: {
      icon: 'bg-rose-400/15 text-rose-300 ring-rose-400/25',
      bar: 'from-rose-400 to-pink-500',
    },
  };

  const theme = accents[accent] || accents.indigo;

  return (
    <div className="card card-hover relative overflow-hidden p-5 flex items-start justify-between gap-4">
      <div className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${theme.bar} opacity-80`} />
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{title}</p>
        <p className="mt-2 text-2xl font-bold text-white tracking-tight capitalize">{value}</p>
        {subtitle && <p className="mt-1.5 text-xs text-slate-400">{subtitle}</p>}
      </div>
      {Icon && (
        <div className={`p-3 rounded-xl ring-1 ring-inset shrink-0 ${theme.icon}`}>
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
};
