'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { UserList } from '@/components/social/user-list';

export default function FollowingPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href={`/users/${id}`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to profile
      </Link>

      <div>
        <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
          Following
        </span>
        <h1 className="mt-2 font-display text-3xl leading-tight tracking-tight text-foreground">
          People this member
          <br />
          <span className="italic text-accent">keeps up with.</span>
        </h1>
      </div>

      <UserList
        endpoint={`/api/users/${id}/following`}
        emptyLabel="Not following anyone yet."
      />
    </div>
  );
}
