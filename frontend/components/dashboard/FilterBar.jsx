'use client';

import { useFilters } from '@/context/FilterContext';
import { useLanguage } from '@/context/LanguageContext';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

/**
 * FilterBar - region / zone / woreda / kebele / CBO / date-range filters.
 * Every change instantly re-runs all React Query hooks using useFilteredQuery.
 */
export default function FilterBar() {
  const { filters, setFilter, reset } = useFilters();
  const { t } = useLanguage();

  const { data } = useQuery({
    queryKey: ['filters'],
    queryFn: () => api.get('/api/filters'),
    staleTime: 5 * 60 * 1000,
  });

  const select = (key, label, options) => (
    <label className="flex flex-col gap-1 text-xs">
      <span className="font-medium text-slate-500 dark:text-slate-400">{label}</span>
      <select
        value={filters[key]}
        onChange={(e) => setFilter(key, e.target.value)}
        className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm text-slate-700 outline-none focus:border-brand-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
      >
        <option value="">{t('filters.all')}</option>
        {(options || []).map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-2xl bg-white p-4 shadow-card border border-slate-100 dark:border-slate-700 dark:bg-slate-800/70">
      {select('region', t('filters.region'), data?.regions)}
      {select('zone', t('filters.zone'), data?.zones)}
      {select('woreda', t('filters.woreda'), data?.woredas)}
      {select('kebele', t('filters.kebele'), data?.kebeles)}
      {select('cboName', t('filters.cbo'), data?.cbos)}
      <label className="flex flex-col gap-1 text-xs">
        <span className="font-medium text-slate-500 dark:text-slate-400">{t('filters.dateFrom')}</span>
        <input
          type="date"
          value={filters.dateFrom}
          onChange={(e) => setFilter('dateFrom', e.target.value)}
          className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm text-slate-700 outline-none focus:border-brand-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs">
        <span className="font-medium text-slate-500 dark:text-slate-400">{t('filters.dateTo')}</span>
        <input
          type="date"
          value={filters.dateTo}
          onChange={(e) => setFilter('dateTo', e.target.value)}
          className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm text-slate-700 outline-none focus:border-brand-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
        />
      </label>
      <button
        onClick={reset}
        className="h-9 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
      >
        {t('filters.reset')}
      </button>
    </div>
  );
}
