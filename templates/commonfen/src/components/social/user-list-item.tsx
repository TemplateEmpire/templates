import Link from 'next/link';
import { Avatar } from './avatar';

// Single row for lists of users (followers, following, search results).
// Intentionally minimal — no Follow button here to avoid per-row state; users
// click through to the target profile to follow.

interface UserListItemProps {
  id: string;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
}

export function UserListItem({ id, name, bio, avatarUrl }: UserListItemProps) {
  return (
    <Link
      href={`/users/${id}`}
      className="flex items-start gap-4 rounded-3xl border border-border/60 bg-card p-4 transition-colors hover:border-border"
    >
      <Avatar id={id} name={name} avatarUrl={avatarUrl} size={48} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground">{name}</p>
        {bio && (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {bio}
          </p>
        )}
      </div>
    </Link>
  );
}
