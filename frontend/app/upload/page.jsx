'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth, useLanguage } from '@/hooks';
import AppShell from '@/components/layout/AppShell';
import Dropzone from '@/components/upload/Dropzone';
import { Card, Badge, EmptyState } from '@/components/ui/Card';
import { api } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';

export default function UploadPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { t } = useLanguage();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [authLoading, user, router]);

  const { data: history } = useQuery({
    queryKey: ['uploads'],
    queryFn: () => api.get('/api/upload'),
    enabled: !!user,
  });

  if (authLoading || !user) return <div className="flex min-h-screen items-center justify-center" />;

  return (
    <AppShell title={t('upload.title')}>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <Dropzone
            onImported={() => {
              queryClient.invalidateQueries();
            }}
          />
        </div>
        <Card title={t('upload.history')}>
          {!history?.length ? (
            <EmptyState message={t('common.noData')} />
          ) : (
            <ul className="space-y-3">
              {history.map((u) => (
                <li key={u.id} className="rounded-xl border border-slate-100 p-3 text-sm dark:border-slate-700">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-medium">{u.originalName}</p>
                    <Badge color={u.status === 'COMPLETED' ? 'green' : u.status === 'PARTIAL' ? 'amber' : u.status === 'FAILED' ? 'red' : 'gray'}>
                      {u.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {u.recordsImported}/{u.recordsTotal} {t('upload.rows')} · {new Date(u.createdAt).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
