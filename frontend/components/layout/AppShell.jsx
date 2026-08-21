'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

/** AppShell - sidebar + topbar layout wrapper for every page. */
export default function AppShell({ title, children }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="lg:pl-64">
        <Topbar title={title} onMenu={() => setOpen(true)} />
        <main className="mx-auto max-w-[1400px] p-5">{children}</main>
      </div>
    </div>
  );
}
