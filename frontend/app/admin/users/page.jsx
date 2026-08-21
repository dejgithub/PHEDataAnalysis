'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import { useAuth, useLanguage } from '@/hooks';
import AppShell from '@/components/layout/AppShell';
import { Card, Spinner, Badge } from '@/components/ui/Card';

export default function UsersPage() {
  const { user, loading: authLoading, isAdmin } = useAuth();
  const router = useRouter();
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'VIEWER' });

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [authLoading, user, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => api.get('/api/users'),
    enabled: !!user && isAdmin,
  });

  if (authLoading || !user) return <div className="flex min-h-screen items-center justify-center" />;
  if (!isAdmin) {
    return (
      <AppShell title={t('users.title')}>
        <Card>Admin access required.</Card>
      </AppShell>
    );
  }

  const createUser = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/users', form);
      toast.success(t('common.saved'));
      setForm({ name: '', email: '', password: '', role: 'VIEWER' });
      queryClient.invalidateQueries({ queryKey: ['users'] });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toggleActive = async (u) => {
    try {
      await api.put(`/api/users/${u.id}`, { isActive: !u.isActive });
      queryClient.invalidateQueries({ queryKey: ['users'] });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const changeRole = async (u, role) => {
    try {
      await api.put(`/api/users/${u.id}`, { role });
      queryClient.invalidateQueries({ queryKey: ['users'] });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const removeUser = async (u) => {
    if (!window.confirm(`Delete ${u.email}?`)) return;
    try {
      await api.del(`/api/users/${u.id}`);
      queryClient.invalidateQueries({ queryKey: ['users'] });
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <AppShell title={t('users.title')}>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card title={t('users.add')} className="xl:col-span-1">
          <form onSubmit={createUser} className="space-y-3">
            {[
              ['name', t('users.name'), 'text'],
              ['email', t('users.email'), 'email'],
              ['password', t('users.password'), 'password'],
            ].map(([key, label, type]) => (
              <label key={key} className="block text-xs">
                <span className="mb-1 block font-medium text-slate-500">{label}</span>
                <input
                  type={type}
                  required
                  value={form[key]}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-brand-500 dark:border-slate-600 dark:bg-slate-700"
                />
              </label>
            ))}
            <label className="block text-xs">
              <span className="mb-1 block font-medium text-slate-500">{t('users.role')}</span>
              <select
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                className="h-10 w-full rounded-lg border border-slate-200 px-2 text-sm dark:border-slate-600 dark:bg-slate-700"
              >
                <option value="ADMIN">{t('roles.ADMIN')}</option>
                <option value="DATA_MANAGER">{t('roles.DATA_MANAGER')}</option>
                <option value="VIEWER">{t('roles.VIEWER')}</option>
              </select>
            </label>
            <button type="submit" className="h-10 w-full rounded-lg bg-brand-600 font-semibold text-white hover:bg-brand-700">
              {t('users.add')}
            </button>
          </form>
        </Card>

        <Card title={`${t('users.title')} (${data?.length ?? 0})`} className="xl:col-span-2">
          {isLoading ? (
            <Spinner />
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase text-slate-400 dark:border-slate-700">
                  <th className="py-2 pr-3">{t('users.name')}</th>
                  <th className="py-2 pr-3">{t('users.email')}</th>
                  <th className="py-2 pr-3">{t('users.role')}</th>
                  <th className="py-2 pr-3">{t('users.active')}</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {(data || []).map((u) => (
                  <tr key={u.id} className="border-b border-slate-50 last:border-0 dark:border-slate-800">
                    <td className="py-2 pr-3 font-medium">{u.name}</td>
                    <td className="py-2 pr-3 text-slate-500">{u.email}</td>
                    <td className="py-2 pr-3">
                      <select
                        value={u.role}
                        onChange={(e) => changeRole(u, e.target.value)}
                        disabled={u.id === user.id}
                        className="rounded border border-slate-200 px-1.5 py-1 text-xs dark:border-slate-600 dark:bg-slate-700"
                      >
                        <option value="ADMIN">{t('roles.ADMIN')}</option>
                        <option value="DATA_MANAGER">{t('roles.DATA_MANAGER')}</option>
                        <option value="VIEWER">{t('roles.VIEWER')}</option>
                      </select>
                    </td>
                    <td className="py-2 pr-3">
                      <Badge color={u.isActive ? 'green' : 'gray'}>{u.isActive ? '✓' : '✗'}</Badge>
                    </td>
                    <td className="py-2 text-right whitespace-nowrap">
                      <button onClick={() => toggleActive(u)} disabled={u.id === user.id} className="mr-1 rounded p-1 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-700">
                        {u.isActive ? '🚫' : '✅'}
                      </button>
                      <button onClick={() => removeUser(u)} disabled={u.id === user.id} className="rounded p-1 hover:bg-red-50 disabled:opacity-30 dark:hover:bg-red-900/30">
                        🗑
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
