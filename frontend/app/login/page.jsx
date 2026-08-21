'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth, useLanguage } from '@/hooks';

export default function LoginPage() {
  const { login } = useAuth();
  const { t, lang, setLang } = useLanguage();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await login(data.email, data.password);
      toast.success(`${t('login.title')} ✓`);
      router.push('/');
    } catch (e) {
      toast.error(e.message || t('login.error'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-900 via-brand-800 to-slate-900 p-4">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center text-white">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-2xl">🌲</div>
          <h1 className="text-xl font-bold">{t('appName')}</h1>
          <p className="text-sm text-brand-200">{t('appOrg')}</p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 rounded-2xl bg-white p-7 shadow-xl dark:bg-slate-800"
        >
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">{t('login.email')}</label>
            <input
              type="email"
              {...register('email', { required: true })}
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-brand-500 dark:border-slate-600 dark:bg-slate-700"
              placeholder="admin@phe-ec.org"
            />
            {errors.email && <p className="mt-1 text-xs text-red-500">Required</p>}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">{t('login.password')}</label>
            <input
              type="password"
              {...register('password', { required: true })}
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-brand-500 dark:border-slate-600 dark:bg-slate-700"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="h-10 w-full rounded-lg bg-brand-600 font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
          >
            {submitting ? '...' : t('login.submit')}
          </button>
          <div className="flex items-center justify-between pt-1 text-xs text-slate-400">
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="rounded-md border border-slate-200 px-1.5 py-1 dark:border-slate-600 dark:bg-slate-700"
            >
              <option value="en">English</option>
              <option value="om">Afaan Oromo</option>
            </select>
            <span>PFM / OCAT Analysis System</span>
          </div>
        </form>
      </div>
    </div>
  );
}
