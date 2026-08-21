'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useLanguage } from '@/hooks';
import AppShell from '@/components/layout/AppShell';
import FilterBar from '@/components/dashboard/FilterBar';
import { Card, Spinner, EmptyState, Badge } from '@/components/ui/Card';
import BarChart from '@/charts/BarChart';
import useFilteredQuery from '@/hooks/useFilteredQuery';

export default function SummaryPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { t, lang } = useLanguage();

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [authLoading, user, router]);

  const { data, isLoading } = useFilteredQuery(['summary', lang], `/api/summary?lang=${lang}`);

  if (authLoading || !user) return <div className="flex min-h-screen items-center justify-center" />;

  const categories = data?.categories || [];
  const questions = data?.questions || [];

  return (
    <AppShell title={t('summary.title')}>
      <div className="space-y-5">
        <FilterBar />

        {isLoading && <Spinner label={t('common.loading')} />}
        {!isLoading && (!data || data.n === 0) && <EmptyState message={t('common.noData')} />}

        {data && data.n > 0 && (
          <>
            {/* Category aggregate (Chart sheet) */}
            <Card title={t('summary.categoryAggregate')} subtitle={`N = ${data.n}`}>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="h-64">
                  <BarChart
                    data={{
                      labels: categories.map((c) => c.short),
                      datasets: [{ label: t('summary.avg'), data: categories.map((c) => c.average) }],
                    }}
                  />
                </div>
                <table className="w-full self-start text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs uppercase text-slate-400 dark:border-slate-700">
                      <th className="py-2 pr-3">{t('filters.cbo')}</th>
                      <th className="py-2 pr-3 text-right">{t('summary.n')}</th>
                      <th className="py-2 pr-3 text-right">{t('summary.sum')}</th>
                      <th className="py-2 pr-3 text-right">{t('summary.avg')}</th>
                      <th className="py-2 text-right">{t('summary.priorityLevel')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((c) => (
                      <tr key={c.key} className="border-b border-slate-50 last:border-0 dark:border-slate-800">
                        <td className="py-2 pr-3 font-medium">{c.label}</td>
                        <td className="py-2 pr-3 text-right">{c.n}</td>
                        <td className="py-2 pr-3 text-right">{c.sum}</td>
                        <td className="py-2 pr-3 text-right font-semibold">{c.average}</td>
                        <td className="py-2 text-right">
                          <Badge color={c.priority === 1 ? 'red' : c.priority <= 2 ? 'amber' : 'green'}>#{c.priority}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Per-question summary (Summary sheet) */}
            {categories.map((cat, catIdx) => (
              <Card key={cat.key} title={cat.label}>
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs uppercase text-slate-400 dark:border-slate-700">
                      <th className="py-2 pr-3">#</th>
                      <th className="py-2 pr-3">{t('summary.question')}</th>
                      <th className="py-2 pr-3 text-right">{t('summary.n')}</th>
                      <th className="py-2 pr-3 text-right">{t('summary.sum')}</th>
                      <th className="py-2 text-right">{t('summary.avg')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {questions
                      .filter((q) => q.categoryKey === cat.key)
                      .map((q, i) => (
                        <tr key={q.id} className="border-b border-slate-50 last:border-0 dark:border-slate-800">
                          <td className="py-2 pr-3 text-slate-400">{i + 1}</td>
                          <td className="py-2 pr-3">{q.text}</td>
                          <td className="py-2 pr-3 text-right">{q.n}</td>
                          <td className="py-2 pr-3 text-right">{q.sum}</td>
                          <td className="py-2 text-right font-semibold">{q.average}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </Card>
            ))}
          </>
        )}
      </div>
    </AppShell>
  );
}
