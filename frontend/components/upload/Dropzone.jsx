'use client';

import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import { useAuth, useLanguage } from '@/hooks';
import { Card, Spinner, Badge, EmptyState } from '@/components/ui/Card';

/**
 * Dropzone - drag & drop Excel upload with validation preview.
 */
export default function Dropzone({ onImported }) {
  const { canEdit } = useAuth();
  const { t } = useLanguage();
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);

  const handleFile = useCallback((f) => {
    if (!f) return;
    if (!/\.(xlsx|xls|csv)$/i.test(f.name)) {
      toast.error('Only .xlsx / .xls / .csv files are accepted');
      return;
    }
    setFile(f);
    setPreview(null);
  }, []);

  const runPreview = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const data = await api.upload('/api/upload/preview', fd);
      setPreview(data);
      toast.success(`${data.validRows}/${data.totalRows} ${t('upload.valid')}`);
    } catch (e) {
      toast.error(`${t('upload.rejected')}: ${e.message}`);
    } finally {
      setBusy(false);
    }
  };

  const runImport = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const data = await api.upload('/api/upload/confirm', fd);
      toast.success(data.message);
      setPreview(null);
      setFile(null);
      onImported?.(data);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (!canEdit) return <EmptyState message="Viewer role cannot upload data" />;

  return (
    <div className="space-y-5">
      <Card title={t('upload.title')}>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          onClick={() => document.getElementById('phe-file-input')?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-10 text-center transition ${
            dragOver ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20' : 'border-slate-200 hover:border-brand-400 dark:border-slate-600'
          }`}
        >
          <span className="text-3xl">⇪</span>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{t('upload.drop')}</p>
          {file && <p className="mt-1 rounded-lg bg-slate-100 px-3 py-1 text-xs dark:bg-slate-700">{file.name} ({Math.round(file.size / 1024)} KB)</p>}
          <input
            id="phe-file-input"
            type="file"
            accept=".xlsx,.xls,.csv"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </div>

        <div className="mt-4 flex gap-3">
          <button
            onClick={runPreview}
            disabled={!file || busy}
            className="h-10 rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {t('upload.preview')}
          </button>
          <button
            onClick={runImport}
            disabled={!preview || busy || preview.invalidRows > preview.totalRows * 0.5}
            className="h-10 rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {busy ? t('upload.importing') : t('upload.confirm')}
          </button>
        </div>
      </Card>

      {busy && <Spinner label={t('common.loading')} />}

      {preview && (
        <Card
          title={`${t('upload.rows')}: ${preview.totalRows}`}
          subtitle={`${t('upload.language')}: ${preview.language === 'om' ? 'Afaan Oromo' : 'English'} (${preview.sheetName})`}
          actions={
            <div className="flex gap-2">
              <Badge color="green">{t('upload.valid')}: {preview.validRows}</Badge>
              {preview.invalidRows > 0 && <Badge color="red">{t('upload.invalid')}: {preview.invalidRows}</Badge>}
            </div>
          }
        >
          {preview.errors.length > 0 && (
            <div className="mb-4 max-h-40 overflow-auto rounded-xl bg-red-50 p-3 text-xs text-red-700 dark:bg-red-900/20 dark:text-red-300">
              {preview.errors.slice(0, 20).map((err, i) => (
                <p key={i}>Row {err.row}: {err.errors.join('; ')}</p>
              ))}
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 uppercase text-slate-400 dark:border-slate-700">
                  <th className="py-2 pr-3">Region</th>
                  <th className="py-2 pr-3">Zone</th>
                  <th className="py-2 pr-3">Woreda</th>
                  <th className="py-2 pr-3">Kebele</th>
                  <th className="py-2 pr-3">CBO</th>
                  <th className="py-2 pr-3">Members</th>
                  <th className="py-2 pr-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {preview.preview.map((row, i) => (
                  <tr key={i} className="border-b border-slate-50 last:border-0 dark:border-slate-800">
                    <td className="py-1.5 pr-3">{row.region}</td>
                    <td className="py-1.5 pr-3">{row.zone}</td>
                    <td className="py-2 pr-3">{row.woreda}</td>
                    <td className="py-1.5 pr-3">{row.kebele}</td>
                    <td className="py-1.5 pr-3 font-medium">{row.cboName}</td>
                    <td className="py-1.5 pr-3">{row.totalMembers}</td>
                    <td className="py-1.5 pr-3">{row.collectionDate?.slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
