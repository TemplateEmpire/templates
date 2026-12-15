import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { PageTransition } from '@/components/ui/page-transition';
import { CommandPalette } from '@/components/cmdk/command-palette';
import { validateRefreshToken } from '@/lib/auth/session';
import { REFRESH_TOKEN_COOKIE } from '@/lib/auth/cookie';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { env } from '@/lib/env';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE);

  if (!refreshToken?.value) {
    redirect('/login');
  }

  const session = await validateRefreshToken(refreshToken.value);
  if (!session) {
    redirect('/login');
  }

  const { userId, role } = session;
  const [user] = await db.select({ name: users.name }).from(users).where(eq(users.id, userId)).limit(1);
  const demoMode = env.DEMO_MODE;

  return (
    <AppShell demoMode={demoMode} userRole={role} userName={user?.name}>
      <CommandPalette />
      <PageTransition>{children}</PageTransition>
    </AppShell>
  );
}
