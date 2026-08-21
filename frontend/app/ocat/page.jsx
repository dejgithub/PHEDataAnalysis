'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useLanguage } from '@/hooks';
import AppShell from '@/components/layout/AppShell';
import FilterBar from '@/components/dashboard/FilterBar';
import { Card, Spinner, EmptyState } from '@/components/ui/Card';
import RadarChart from '@/charts/RadarChart';
import useFilteredQuery from '@/hooks/useFilteredQuery';

export default function OcatPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { t } = useLanguage();
  const [selectedCbo, setSelectedCbo] = useState(null);

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [authLoading, user, router]);

  const { data, isLoading } = useFilteredQuery(['ocat'], '/api/ocat');

  if (authLoading || !user) return <div className="flex min-h-screen items-center justify-center" />;

  const rows = data?.rows || [];
  const selected = rows.find((r) => r.pheDataId === selectedCbo);

  return (
    <AppShell title={t('ocat.title')}>
      <div className="space-y-5">
        <FilterBar />

        {isLoading && <Spinner label={t('common.loading')} />}
        {!isLoading && rows.length === 0 && <EmptyState message={t('common.noData')} />}

        {!isLoading && rows.length > 0 && (
          <>
            <Card title={`${t('ocat.title')} (${rows.length})`}>
              <div className="max-h-[520px] overflow-auto">
                <table className="w-full min-w-[900px] text-left text-sm">
                  <thead className="sticky top-0 bg-white text-xs uppercase text-slate-400 dark:bg-slate-800">
                    <tr className="border-b border-slate-100 dark:border-slate-700">
                      <th className="px-3 py-2">{t('ocat.rank')}</th>
                      <th className="px-3 py-2">{t('ocat.cbo')}</th>
                      <th className="px-3 py-2">{t('filters.zone')}</th>
                      <th className="px-3 py-2 text-right">{t('ocat.governance')} /20</th>
                      <th className="px-3 py-2 text-right">{t('ocat.finance')} /20</th>
                      <th className="px-3 py-2 text-right">{t('ocat.business')} /20</th>
                      <th className="px-3 py-2 text-right">{t('ocat.forest')} /20</th>
                      <th className="px-3 py-2 text-right">{t('ocat.women')} /20</th>
                      <th className="px-3 py-2 text-right">{t('ocat.total')}</th>
                      <th className="px-3 py-2 text-right">{t('ocat.average')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr
                        key={row.pheDataId}
                        onClick={() => setSelectedCbo(row.pheDataId)}
                        className={`cursor-pointer border-b border-slate-50 last:border-0 hover:bg-brand-50/50 dark:border-slate-800 dark:hover:bg-brand-900/20 ${
                          selectedCbo === row.pheDataId ? 'bg-brand-50 dark:bg-brand-900/30' : ''
                        }`}
                      >
                        <td className="px-3 py-2 font-semibold">#{row.rank}</td>
                        <td className="px-3 py-2 font-medium">{row.cboName}</td>
                        <td className="px-3 py-2 text-slate-500">{row.zone}</td>
                        <td className="px-3 py-2 text-right">{row.governance}</td>
                        <td className="px-3 py-2 text-right">{row.finance}</td>
                        <td className="px-3 py-2 text-right">{row.business}</td>
                        <td className="px-3 py-2 text-right">{row.forestManagement}</td>
                        <td className="px-3 py-2 text-right">{row.womenEmpowerment}</td>
                        <td className="px-3 py-2 text-right font-bold">{row.totalScore}</td>
                        <td className="px-3 py-2 text-right">{row.averageScore}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {selected && (
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <Card title={`${selected.cboName} — ${t('dashboard.categoryRadar')}`}>
                  <div className="h-72">
                    <RadarChart
                      data={{
                        labels: [t('ocat.governance'), t('ocat.finance'), t('ocat.business'), t('ocat.forest'), t('ocat.women')],
                        datasets: [{ label: selected.cboName, data: [
                          selected.governance, selected.finance, selected.business,
                          selected.forestManagement, selected.womenEmpowerment,
                        ] }],
                      }}
                    />
                  </div>
                </Card>
                <Card title={t('ocat.priority')}>
                  <ul className="space-y-2 text-sm">
                    {Object.entries(selected.priorities)
                      .sort((a, b) => a[1] - b[1])
                      .map(([key, level], idx) => (
                        <li key={key} className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-2.5 dark:border-slate-700">
                          <span className="font-medium">{t(`ocat.${key === 'forestManagement' ? 'forest' : key}`)}</span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              level === 1 ? 'bg-red-100 text-red-700' : level <= 2 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            #{level} {level === 1 ? '← priority' : ''}
                          </span>
                        </li>
                      ))}
                  </ul>
                </Card>
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
