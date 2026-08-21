'use client';

import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import { useAuth, useLanguage } from '@/hooks';
import { Badge } from '@/components/ui/Card';

/**
 * DataTable - advanced table: search, sort, pagination, column filters,
 * row selection + export/delete of selected records.
 */
export default function DataTable() {
  const { canEdit } = useAuth();
  const { t } = useLanguage();

  const [page, setPage] = useState(1);
  const [pageSize] = useState(25);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('id');
  const [sortDir, setSortDir] = useState('asc');
  const [columnFilters, setColumnFilters] = useState({ region: '', zone: '', woreda: '', kebele: '', cboName: '' });
  const [selected, setSelected] = useState(new Set());
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({});

  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
    sortBy,
    sortDir,
    ...(search ? { search } : {}),
    ...Object.fromEntries(Object.entries(columnFilters).filter(([, v]) => v)),
  }).toString();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['phe', params],
    queryFn: () => api.get(`/api/phe?${params}`),
    keepPreviousData: true,
  });

  const rows = data?.rows || [];
  const total = data?.total || 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const toggleAll = () => {
    setSelected((prev) => (prev.size === rows.length ? new Set() : new Set(rows.map((r) => r.id))));
  };

  const exportSelected = async () => {
    try {
      const body = selected.size ? { ids: [...selected] } : {};
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/reports/records-excel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${window.localStorage.getItem('phe_token')}`,
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      downloadBlob(blob, `PHE_Records_${Date.now()}.xlsx`);
      toast.success('Exported ✓');
    } catch (e) {
      toast.error(e.message);
    }
  };

  const deleteSelected = async () => {
    if (!selected.size || !window.confirm(t('data.confirmDelete'))) return;
    try {
      await api.post('/api/phe/bulk-delete', { ids: [...selected] });
      toast.success(`${selected.size} ${t('data.records')} deleted`);
      setSelected(new Set());
      refetch();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const startEdit = (row) => {
    setEditing(row.id);
    setEditForm({
      cboName: row.cboName || '',
      region: row.region || '',
      zone: row.zone || '',
      woreda: row.woreda || '',
      kebele: row.kebele || '',
      totalMembers: row.totalMembers ?? '',
      maleMembers: row.maleMembers ?? '',
      femaleMembers: row.femaleMembers ?? '',
    });
  };

  const saveEdit = async () => {
    try {
      await api.put(`/api/phe/${editing}`, editForm);
      toast.success(t('common.saved'));
      setEditing(null);
      refetch();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const deleteOne = async (id) => {
    if (!window.confirm(t('data.confirmDelete'))) return;
    try {
      await api.del(`/api/phe/${id}`);
      toast.success(t('data.delete') + ' ✓');
      refetch();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const sortIcon = (field) => (sortBy === field ? (sortDir === 'asc' ? ' ▲' : ' ▼') : '');

  const th = (label, field, filterKey) => (
    <th className="whitespace-nowrap px-3 py-2 text-left">
      <button
        onClick={() => {
          setSortBy(field);
          setSortDir(sortBy === field && sortDir === 'asc' ? 'desc' : 'asc');
        }}
        className="font-semibold uppercase tracking-wide hover:text-brand-600"
      >
        {label}
        {sortIcon(field)}
      </button>
      {filterKey && (
        <input
          value={columnFilters[filterKey]}
          onChange={(e) => {
            setColumnFilters((f) => ({ ...f, [filterKey]: e.target.value }));
            setPage(1);
          }}
          placeholder="⌕"
          className="mt-1 block w-24 rounded border border-slate-200 px-1 py-0.5 text-xs font-normal normal-case dark:border-slate-600 dark:bg-slate-700"
        />
      )}
    </th>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder={t('data.search')}
          className="h-10 w-72 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-brand-500 dark:border-slate-600 dark:bg-slate-800"
        />
        <span className="text-sm text-slate-400">
          {total} {t('data.records')}
        </span>
        <div className="ml-auto flex gap-2">
          <button
            onClick={exportSelected}
            className="h-10 rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
          >
            ⬇ {t('data.exportSelected')} {selected.size > 0 && `(${selected.size})`}
          </button>
          {canEdit && selected.size > 0 && (
            <button onClick={deleteSelected} className="h-10 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700">
              🗑 {t('data.deleteSelected')}
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-card dark:border-slate-700 dark:bg-slate-800/70">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-slate-100 text-xs text-slate-400 dark:border-slate-700">
            <tr>
              <th className="px-3 py-2">
                <input type="checkbox" checked={rows.length > 0 && selected.size === rows.length} onChange={toggleAll} />
              </th>
              <th className="px-3 py-2">ID</th>
              {th(t('filters.region'), 'region', 'region')}
              {th(t('filters.zone'), 'zone', 'zone')}
              {th(t('filters.woreda'), 'woreda', 'woreda')}
              {th(t('filters.kebele'), 'kebele', 'kebele')}
              {th(t('ocat.cbo'), 'cboName', 'cboName')}
              <th className="px-3 py-2 font-semibold uppercase">Members</th>
              {th(t('ocat.total'), 'totalScore')}
              {th(t('ocat.average'), 'averageScore')}
              {th(t('ocat.rank'), 'rank')}
              {canEdit && <th className="px-3 py-2" />}
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={13} className="py-8 text-center text-slate-400">{t('common.loading')}</td>
              </tr>
            )}
            {!isLoading && rows.length === 0 && (
              <tr>
                <td colSpan={13} className="py-8 text-center text-slate-400">{t('common.noData')}</td>
              </tr>
            )}
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60 dark:border-slate-800 dark:hover:bg-slate-700/30">
                <td className="px-3 py-2">
                  <input
                    type="checkbox"
                    checked={selected.has(row.id)}
                    onChange={() =>
                      setSelected((prev) => {
                        const next = new Set(prev);
                        if (next.has(row.id)) next.delete(row.id);
                        else next.add(row.id);
                        return next;
                      })
                    }
                  />
                </td>
                <td className="px-3 py-2 text-slate-400">{row.id}</td>
                {editing === row.id ? (
                  <>
                    {['region', 'zone', 'woreda', 'kebele', 'cboName'].map((f) => (
                      <td key={f} className="px-3 py-2">
                        <input
                          value={editForm[f]}
                          onChange={(e) => setEditForm((v) => ({ ...v, [f]: e.target.value }))}
                          className="w-28 rounded border border-brand-300 px-1.5 py-1 text-xs dark:bg-slate-700"
                        />
                      </td>
                    ))}
                    <td className="px-3 py-2">—</td>
                    <td className="px-3 py-2">—</td>
                    <td className="px-3 py-2">—</td>
                    <td className="px-3 py-2">—</td>
                    <td className="px-3 py-2 text-right">
                      <button onClick={saveEdit} className="mr-2 rounded bg-emerald-600 px-2 py-1 text-xs text-white">✓</button>
                      <button onClick={() => setEditing(null)} className="rounded bg-slate-300 px-2 py-1 text-xs dark:bg-slate-600">✕</button>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-3 py-2">{row.region}</td>
                    <td className="px-3 py-2">{row.zone}</td>
                    <td className="px-3 py-2">{row.woreda}</td>
                    <td className="px-3 py-2">{row.kebele}</td>
                    <td className="px-3 py-2 font-medium">{row.cboName}</td>
                    <td className="px-3 py-2">{row.totalMembers}</td>
                    <td className="px-3 py-2 font-semibold">{row.ocatScore?.totalScore ?? '—'}</td>
                    <td className="px-3 py-2">{row.ocatScore ? Math.round(row.ocatScore.averageScore * 10) / 10 : '—'}</td>
                    <td className="px-3 py-2">
                      {row.ocatScore?.rank ? <Badge color={row.ocatScore.rank <= 3 ? 'green' : 'gray'}>#{row.ocatScore.rank}</Badge> : '—'}
                    </td>
                    {canEdit && (
                      <td className="px-3 py-2 text-right whitespace-nowrap">
                        <button onClick={() => startEdit(row)} className="mr-1 rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-700" title={t('data.edit')}>✏️</button>
                        <button onClick={() => deleteOne(row.id)} className="rounded p-1 hover:bg-red-50 dark:hover:bg-red-900/30" title={t('data.delete')}>🗑</button>
                      </td>
                    )}
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-400">
          {t('data.records')} {page} / {totalPages}
        </span>
        <div className="flex gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="h-9 rounded-lg border border-slate-200 px-3 disabled:opacity-40 dark:border-slate-600"
          >
            ←
          </button>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="h-9 rounded-lg border border-slate-200 px-3 disabled:opacity-40 dark:border-slate-600"
          >
            →
          </button>
        </div>
      </div>
    </div>
  );
}

function downloadBlob(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
}
