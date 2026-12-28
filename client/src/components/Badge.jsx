const STATUS_STYLES = {
  active: { pill: 'bg-emerald-400/15 text-emerald-300 ring-emerald-400/30', dot: 'bg-emerald-400' },
  present: { pill: 'bg-emerald-400/15 text-emerald-300 ring-emerald-400/30', dot: 'bg-emerald-400' },
  approved: { pill: 'bg-emerald-400/15 text-emerald-300 ring-emerald-400/30', dot: 'bg-emerald-400' },
  paid: { pill: 'bg-emerald-400/15 text-emerald-300 ring-emerald-400/30', dot: 'bg-emerald-400' },
  remote: { pill: 'bg-sky-400/15 text-sky-300 ring-sky-400/30', dot: 'bg-sky-400' },
  processed: { pill: 'bg-cyan-400/15 text-cyan-300 ring-cyan-400/30', dot: 'bg-cyan-400' },
  pending: { pill: 'bg-amber-400/15 text-amber-300 ring-amber-400/30', dot: 'bg-amber-400' },
  late: { pill: 'bg-amber-400/15 text-amber-300 ring-amber-400/30', dot: 'bg-amber-400' },
  probation: { pill: 'bg-amber-400/15 text-amber-300 ring-amber-400/30', dot: 'bg-amber-400' },
  'on-leave': { pill: 'bg-violet-400/15 text-violet-300 ring-violet-400/30', dot: 'bg-violet-400' },
  'half-day': { pill: 'bg-orange-400/15 text-orange-300 ring-orange-400/30', dot: 'bg-orange-400' },
  rejected: { pill: 'bg-rose-400/15 text-rose-300 ring-rose-400/30', dot: 'bg-rose-400' },
  absent: { pill: 'bg-rose-400/15 text-rose-300 ring-rose-400/30', dot: 'bg-rose-400' },
  terminated: { pill: 'bg-rose-400/15 text-rose-300 ring-rose-400/30', dot: 'bg-rose-400' },
  cancelled: { pill: 'bg-white/10 text-slate-300 ring-white/20', dot: 'bg-slate-400' },
  inactive: { pill: 'bg-white/10 text-slate-300 ring-white/20', dot: 'bg-slate-400' },
  draft: { pill: 'bg-white/10 text-slate-300 ring-white/20', dot: 'bg-slate-400' },
  admin: { pill: 'bg-cyan-400/15 text-cyan-300 ring-cyan-400/30', dot: 'bg-cyan-400' },
  hr: { pill: 'bg-violet-400/15 text-violet-300 ring-violet-400/30', dot: 'bg-violet-400' },
  manager: { pill: 'bg-sky-400/15 text-sky-300 ring-sky-400/30', dot: 'bg-sky-400' },
  employee: { pill: 'bg-white/10 text-slate-300 ring-white/20', dot: 'bg-slate-400' },
};

const DEFAULT_STYLE = {
  pill: 'bg-white/10 text-slate-300 ring-white/20',
  dot: 'bg-slate-400',
};

export const Badge = ({ value = '', className = '' }) => {
  const key = String(value).toLowerCase();
  const { pill, dot } = STATUS_STYLES[key] || DEFAULT_STYLE;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ring-1 ring-inset capitalize ${pill} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {String(value).replace('-', ' ')}
    </span>
  );
};
