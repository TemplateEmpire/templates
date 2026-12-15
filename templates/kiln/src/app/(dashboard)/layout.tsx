import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { PageTransition } from '@/components/ui/page-transition';
import { validateRefreshToken } from '@/lib/auth/session';
import { REFRESH_TOKEN_COOKIE } from '@/lib/auth/cookie';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { and, eq, isNull } from 'drizzle-orm';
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
  const [user] = await db
    .select({ name: users.name })
    .from(users)
    .where(and(eq(users.id, userId), isNull(users.deletedAt)))
    .limit(1);
  const demoMode = env.DEMO_MODE;

  return (
    <AppShell demoMode={demoMode} userRole={role} userName={user?.name}>
      <PageTransition>{children}</PageTransition>
    </AppShell>
  );
}
