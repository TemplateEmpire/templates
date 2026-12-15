import Link from 'next/link';
import { SecurityCommandCenter } from '@/components/security/security-command-center';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';

export const metadata = {
  title: 'Security Command Center',
  description: 'Your sessions, recent activity, and the active password policy.',
};

export default function SecurityPage() {
  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Security' }]} />
      <div>
        <h1 className="font-display text-2xl tracking-tight">
          Security
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your active sessions, recent login activity, and the active password
          policy. For the full audit history see{' '}
          <Link
            href="/audit-log?actions=user.login,user.login_failed"
            className="underline underline-offset-4 hover:text-foreground"
          >
            Audit Log
          </Link>
          .
        </p>
      </div>
      <SecurityCommandCenter />
    </div>
  );
}
