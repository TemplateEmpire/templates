'use client';

import { useState } from 'react';
import { Sidebar } from './sidebar';
import { Navbar } from './navbar';
import { DemoBanner } from '@/lib/demo/demo-banner';

interface AppShellProps {
  children: React.ReactNode;
  demoMode?: boolean;
  userRole?: string;
  userName?: string;
}

export function AppShell({ children, demoMode, userRole, userName }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} userRole={userRole} />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {demoMode && <DemoBanner />}
        <Navbar onMobileMenuToggle={() => setMobileOpen((o) => !o)} userName={userName} />
        <main id="main-content" tabIndex={-1} className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6">
          <div className="w-full min-w-0">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

