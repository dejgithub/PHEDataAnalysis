'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useLanguage } from '@/hooks';
import AppShell from '@/components/layout/AppShell';
import StatCard from '@/components/dashboard/StatCard';
import FilterBar from '@/components/dashboard/FilterBar';
import { Card, Spinner, EmptyState } from '@/components/ui/Card';
import useFilteredQuery from '@/hooks/useFilteredQuery';
import BarChart from '@/charts/BarChart';
import PieChart from '@/charts/PieChart';
import DoughnutChart from '@/charts/DoughnutChart';
import LineChart from '@/charts/LineChart';
import RadarChart from '@/charts/RadarChart';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { t } = useLanguage();

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [authLoading, user, router]);

  const { data, isLoading } = useFilteredQuery(['dashboard'], '/api/dashboard');

  if (authLoading || !user) return <div className="flex min-h-screen items-center justify-center"><Spinner /></div>;

  const d = data;

  return (
    <AppShell title={t('dashboard.title')}>
      <div className="space-y-5">
        <FilterBar />

        {/* KPI cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label={t('dashboard.totalAssessments')} value={d?.totalAssessments ?? '—'} icon="📋" accent="brand" />
          <StatCard
            label={t('dashboard.averageOcat')}
            value={d ? `${d.averageOcat}` : '—'}
            sub={d ? `max ${d.maxTotalScore}` : ''}
            icon="📊"
            accent="blue"
          />
          <StatCard
            label={t('dashboard.highest')}
            value={d?.highestScore ?? '—'}
            sub={d?.topCbo?.cboName}
            icon="🏆"
            accent="amber"
          />
          <StatCard
            label={t('dashboard.lowest')}
            value={d?.lowestScore ?? '—'}
            sub={d?.lowestCbo?.cboName}
            icon="⚠️"
            accent="red"
          />
        </div>

        {isLoading && <Spinner label={t('common.loading')} />}
        {!isLoading && d && d.totalAssessments === 0 && (
          <EmptyState message={t('common.noData')} />
        )}

        {!isLoading && d && d.totalAssessments > 0 && (
          <>
            {/* Region / Zone / Woreda comparisons */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <Card title={t('dashboard.regionComparison')}>
                <div className="h-64">
                  <BarChart
                    data={{
                      labels: d.regionComparison.map((r) => r.label),
                      datasets: [{ label: t('dashboard.averageOcat'), data: d.regionComparison.map((r) => r.averageTotal) }],
                    }}
                  />
                </div>
              </Card>
              <Card title={t('dashboard.zoneComparison')}>
                <div className="h-64">
                  <BarChart
                    data={{
                      labels: d.zoneComparison.map((r) => r.label),
                      datasets: [{ label: t('dashboard.averageOcat'), data: d.zoneComparison.map((r) => r.averageTotal) }],
                    }}
                  />
                </div>
              </Card>
              <Card title={t('dashboard.woredaComparison')}>
                <div className="h-64">
                  <BarChart
                    horizontal
                    data={{
                      labels: d.woredaComparison.map((r) => r.label),
                      datasets: [{ label: t('dashboard.averageOcat'), data: d.woredaComparison.map((r) => r.averageTotal) }],
                    }}
                  />
                </div>
              </Card>
            </div>

            {/* Trend + distribution + gender */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <Card title={t('dashboard.trend')} className="xl:col-span-2">
                <div className="h-64">
                  <LineChart
                    data={{
                      labels: d.trend.labels,
                      datasets: [
                        { label: t('dashboard.averageOcat'), data: d.trend.averageTotals },
                        { label: t('dashboard.totalAssessments'), data: d.trend.counts, fill: false, yAxisID: 'y' },
                      ],
                    }}
                  />
                </div>
              </Card>
              <Card title={t('dashboard.distribution')}>
                <div className="h-64">
                  <DoughnutChart
                    data={{ labels: d.scoreDistribution.map((s) => s.label), values: d.scoreDistribution.map((s) => s.count) }}
                  />
                </div>
              </Card>
            </div>

            {/* Radar + category bars + gender pie */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <Card title={t('dashboard.categoryRadar')}>
                <div className="h-64">
                  <RadarChart
                    data={{
                      labels: d.categoryRadar.labels,
                      datasets: [{ label: t('dashboard.averageOcat'), data: d.categoryRadar.averages }],
                    }}
                  />
                </div>
              </Card>
              <Card title={t('dashboard.categoryBars')}>
                <div className="h-64">
                  <BarChart
                    data={{
                      labels: d.categoryBars.labels,
                      datasets: d.categoryBars.datasets.map((ds) => ({ label: ds.label, data: ds.data })),
                    }}
                  />
                </div>
              </Card>
              <Card title={t('dashboard.genderSplit')}>
                <div className="h-64">
                  <PieChart
                    data={{
                      labels: ['Male', 'Female'],
                      values: [d.genderSplit.male, d.genderSplit.female],
                      colors: ['#3b82f6', '#ec4899'],
                    }}
                  />
                </div>
              </Card>
            </div>

            {/* CBO ranking table */}
            <Card title={t('dashboard.cboRanking')}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs uppercase text-slate-400 dark:border-slate-700">
                      <th className="py-2 pr-4">#</th>
                      <th className="py-2 pr-4">{t('ocat.cbo')}</th>
                      <th className="py-2 pr-4">{t('filters.woreda')}</th>
                      <th className="py-2 pr-4 text-right">{t('ocat.total')}</th>
                      <th className="py-2 pr-4 text-right">{t('ocat.rank')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.cboComparison.map((c, i) => (
                      <tr key={c.label} className="border-b border-slate-50 last:border-0 dark:border-slate-800">
                        <td className="py-2 pr-4 text-slate-400">{i + 1}</td>
                        <td className="py-2 pr-4 font-medium">{c.label}</td>
                        <td className="py-2 pr-4 text-slate-500">{c.count} {t('dashboard.assessments')}</td>
                        <td className="py-2 pr-4 text-right font-semibold">{c.averageTotal}</td>
                        <td className="py-2 pr-4 text-right">{i + 1}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
}
