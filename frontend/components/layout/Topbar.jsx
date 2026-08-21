'use client';

import { useLanguage } from '@/context/LanguageContext';

/** Topbar - page title + language switcher. */
export default function Topbar({ title, onMenu }) {
  const { lang, setLang, t } = useLanguage();

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-100 bg-white/80 px-5 py-3 backdrop-blur dark:border-slate-700 dark:bg-slate-900/80">
      <div className="flex items-center gap-3">
        <button onClick={onMenu} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800">
          ☰
        </button>
        <h1 className="text-base font-bold text-slate-800 dark:text-slate-100">{title}</h1>
      </div>
      <label className="flex items-center gap-2 text-xs">
        <span className="hidden text-slate-400 sm:inline">{t('common.language')}:</span>
        <select
          value={lang}
          onChange={(e) => setLang(e.target.value)}
          className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 outline-none focus:border-brand-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="en">English</option>
          <option value="om">Afaan Oromo</option>
        </select>
      </label>
    </header>
  );
}
