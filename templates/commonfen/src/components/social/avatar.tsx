import Image from 'next/image';
import Link from 'next/link';

// Deterministic tone picker: amber → forest → amber-deep based on userId hash.
// Keeps avatars colorful without drifting into vermillion (theme-banned per the
// Social / Community single-warm-hue identity — see src/app/globals.css).
const TONES = [
  'bg-accent/20 text-accent',
  'bg-forest/25 text-forest',
  'bg-accent/30 text-accent',
  'bg-forest/20 text-forest',
] as const;

function hashId(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) | 0;
  return Math.abs(hash);
}

interface AvatarProps {
  id: string;
  name: string;
  avatarUrl?: string | null;
  /** px size — default 40 (h-10). */
  size?: 32 | 40 | 48 | 56 | 72;
  /** Wrap in a Link to the user's profile. */
  linkTo?: string;
  className?: string;
}

const SIZE_CLASSES: Record<number, string> = {
  32: 'size-8 text-xs',
  40: 'size-10 text-sm',
  48: 'size-12 text-base',
  56: 'size-14 text-lg',
  72: 'size-[72px] text-xl',
};

export function Avatar({ id, name, avatarUrl, size = 40, linkTo, className = '' }: AvatarProps) {
  const tone = TONES[hashId(id) % TONES.length]!;
  const initial = name.trim().charAt(0).toUpperCase() || '?';
  const sizeClass = SIZE_CLASSES[size] ?? SIZE_CLASSES[40]!;

  const content = avatarUrl ? (
    <Image
      src={avatarUrl}
      alt=""
      width={size}
      height={size}
      unoptimized
      className={`${sizeClass} shrink-0 rounded-2xl object-cover ${className}`}
    />
  ) : (
    <span
      aria-hidden="true"
      className={`${sizeClass} ${tone} ${className} flex shrink-0 items-center justify-center rounded-2xl font-semibold`}
    >
      {initial}
    </span>
  );

  if (linkTo) {
    return (
      <Link href={linkTo} className="shrink-0" aria-label={`${name}'s profile`}>
        {content}
      </Link>
    );
  }
  return content;
}
