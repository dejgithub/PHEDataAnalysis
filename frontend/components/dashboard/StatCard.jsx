'use client';

/** StatCard - KPI tile used on the dashboard. */
export default function StatCard({ label, value, sub, icon, accent = 'brand' }) {
  const accents = {
    brand: 'bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300',
    blue: 'bg-blue-50 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300',
    red: 'bg-red-50 text-red-600 dark:bg-red-900/40 dark:text-red-300',
  };
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-card border border-slate-100 dark:border-slate-700 dark:bg-slate-800/70">
      {icon && <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg ${accents[accent]}`}>{icon}</div>}
      <div className="min-w-0">
        <p className="truncate text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{value}</p>
        {sub && <p className="truncate text-xs text-slate-400">{sub}</p>}
      </div>
    </div>
  );
}
