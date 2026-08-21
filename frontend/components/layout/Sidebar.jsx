'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth, useLanguage, useTheme } from '@/hooks';

/**
 * Sidebar - main navigation (Power BI / KoboToolbox style).
 */
export default function Sidebar({ open, onClose }) {
  const pathname = usePathname();
  const { t } = useLanguage();
  const { user, isAdmin, logout } = useAuth();
  const { dark, toggle } = useTheme();

  const items = [
    { href: '/', label: t('nav.dashboard'), icon: '▦' },
    { href: '/upload', label: t('nav.upload'), icon: '⇪' },
    { href: '/data', label: t('nav.data'), icon: '☰' },
    { href: '/ocat', label: t('nav.ocat'), icon: '◎' },
    { href: '/summary', label: t('nav.summary'), icon: '▤' },
    { href: '/reports', label: t('nav.reports'), icon: '⎙' },
    ...(isAdmin ? [{ href: '/admin/users', label: t('nav.users'), icon: '◉' }] : []),
  ];

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={onClose} />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-brand-900 text-white transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3 px-5 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/20 text-xl">🌲</div>
          <div>
            <p className="text-sm font-bold leading-tight">{t('appName')}</p>
            <p className="text-[11px] text-brand-200">{t('appOrg')}</p>
          </div>
        </div>

        <nav className="mt-2 flex-1 space-y-1 px-3">
          {items.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  active ? 'bg-brand-600 text-white shadow' : 'text-brand-100 hover:bg-brand-800'
                }`}
              >
                <span className="w-4 text-center opacity-80">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-brand-800 p-4">
          <button
            onClick={toggle}
            className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs text-brand-100 hover:bg-brand-800"
          >
            <span>{dark ? '☀️ Light mode' : '🌙 Dark mode'}</span>
          </button>
          {user && (
            <div className="rounded-lg bg-brand-800/60 px-3 py-2">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-[11px] text-brand-300">{t(`roles.${user.role}`)}</p>
              <button onClick={logout} className="mt-1 text-[11px] text-red-300 hover:text-red-200">
                ⏻ {t('nav.logout')}
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
