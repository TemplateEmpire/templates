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
      <div className="flex flex-col flex-1 overflow-hidden">
        {demoMode && <DemoBanner />}
        <Navbar onMobileMenuToggle={() => setMobileOpen((o) => !o)} userName={userName} />
        <main id="main-content" tabIndex={-1} className="flex-1 overflow-y-auto p-6">
          <div className="w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

