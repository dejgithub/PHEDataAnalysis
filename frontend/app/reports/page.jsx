'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuth, useLanguage, useFilters } from '@/hooks';
import AppShell from '@/components/layout/AppShell';
import FilterBar from '@/components/dashboard/FilterBar';
import { Card, Spinner, EmptyState } from '@/components/ui/Card';
import { api, qs } from '@/lib/api';

export default function ReportsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { t } = useLanguage();
  const { filters } = useFilters();
  const [printData, setPrintData] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [authLoading, user, router]);

  const download = async (path, filename) => {
    setBusy(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}${qs(filters)}`, {
        headers: { Authorization: `Bearer ${window.localStorage.getItem('phe_token')}` },
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Export failed');
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('✓');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const loadPrintView = async () => {
    setBusy(true);
    try {
      const data = await api.get(`/api/reports/print${qs(filters)}`);
      setPrintData(data);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (authLoading || !user) return <div className="flex min-h-screen items-center justify-center" />;

  return (
    <AppShell title={t('reports.title')}>
      <div className="space-y-5">
        <FilterBar />

        <Card title={t('reports.title')} subtitle={t('reports.filtersNote')}>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => download('/api/reports/excel', `PHE_OCAT_Report_${Date.now()}.xlsx`)}
              disabled={busy}
              className="h-11 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              📊 {t('reports.excel')}
            </button>
            <button
              onClick={() => download('/api/reports/pdf', `PHE_Report_${Date.now()}.pdf`)}
              disabled={busy}
              className="h-11 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >
              📄 {t('reports.pdf')}
            </button>
            <button
              onClick={loadPrintView}
              disabled={busy}
              className="h-11 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              🖨 {t('reports.print')}
            </button>
          </div>
        </Card>

        {printData && (
          <Card
            title="PHE CBO Capacity Assessment Report"
            subtitle={`Generated ${new Date(printData.generatedAt).toLocaleString()} — ${printData.dashboard.totalAssessments} assessments`}
            actions={
              <button onClick={() => window.print()} className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white">
                Print this page
              </button>
            }
          >
            <div className="space-y-6 text-sm">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  ['Assessments', printData.dashboard.totalAssessments],
                  ['Avg OCAT', printData.dashboard.averageOcat],
                  ['Highest', printData.dashboard.highestScore],
                  ['Lowest', printData.dashboard.lowestScore],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl border border-slate-100 p-3 dark:border-slate-700">
                    <p className="text-xs uppercase text-slate-400">{label}</p>
                    <p className="text-lg font-bold">{value}</p>
                  </div>
                ))}
              </div>

              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 uppercase text-slate-400 dark:border-slate-700">
                    <th className="py-2 pr-3">Section</th>
                    <th className="py-2 pr-3">N</th>
                    <th className="py-2 pr-3">Sum</th>
                    <th className="py-2 pr-3">Average</th>
                    <th className="py-2">Priority</th>
                  </tr>
                </thead>
                <tbody>
                  {printData.catSummary.map((c) => (
                    <tr key={c.key} className="border-b border-slate-50 dark:border-slate-800">
                      <td className="py-2 pr-3">{c.en}</td>
                      <td className="py-2 pr-3">{c.n}</td>
                      <td className="py-2 pr-3">{c.sum}</td>
                      <td className="py-2 pr-3">{Math.round(c.average * 100) / 100}</td>
                      <td className="py-2 font-bold">#{c.priority}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 uppercase text-slate-400 dark:border-slate-700">
                    <th className="py-2 pr-3">#</th>
                    <th className="py-2 pr-3">CBO</th>
                    <th className="py-2 pr-3">Zone</th>
                    <th className="py-2 pr-3">Woreda</th>
                    {['Gov', 'Fin', 'Bus', 'For', 'Wom'].map((h) => (
                      <th key={h} className="py-2 pr-3 text-right">{h}/20</th>
                    ))}
                    <th className="py-2 pr-3 text-right">Total</th>
                    <th className="py-2 text-right">Rank</th>
                  </tr>
                </thead>
                <tbody>
                  {printData.ocatRows.map((r, i) => (
                    <tr key={i} className="border-b border-slate-50 dark:border-slate-800">
                      <td className="py-1.5 pr-3">{i + 1}</td>
                      <td className="py-1.5 pr-3 font-medium">{r.cboName}</td>
                      <td className="py-1.5 pr-3">{r.zone}</td>
                      <td className="py-1.5 pr-3">{r.woreda}</td>
                      <td className="py-1.5 pr-3 text-right">{r.governance}</td>
                      <td className="py-1.5 pr-3 text-right">{r.finance}</td>
                      <td className="py-1.5 pr-3 text-right">{r.business}</td>
                      <td className="py-1.5 pr-3 text-right">{r.forestManagement}</td>
                      <td className="py-1.5 pr-3 text-right">{r.womenEmpowerment}</td>
                      <td className="py-1.5 pr-3 text-right font-bold">{r.totalScore}</td>
                      <td className="py-1.5 text-right">#{r.rank}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
