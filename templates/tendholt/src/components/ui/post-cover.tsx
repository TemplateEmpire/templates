import { BookOpen, Lightbulb, Map, Megaphone, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  "Business Tips": Lightbulb,
  Guides: Map,
  Tutorial: BookOpen,
  "Product News": Megaphone,
};

interface PostCoverProps {
  category: string;
  className?: string;
}

/**
 * Drawn cover for a blog post: brand-tinted rings with the category icon.
 * Swap it for `next/image` once your posts have real artwork.
 */
export function PostCover({ category, className = "" }: PostCoverProps) {
  const Icon = ICONS[category] ?? BookOpen;
  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden bg-gradient-to-br from-(--brand-accent)/20 via-(--bg-elevated) to-(--brand-accent)/8 ${className}`}
    >
      <svg
        viewBox="0 0 400 200"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full text-(--brand-accent-text)"
        fill="none"
        stroke="currentColor"
      >
        {[44, 72, 104, 140, 180, 224].map((r, i) => (
          <circle key={r} cx={200} cy={100} r={r} strokeOpacity={0.28 - i * 0.04} />
        ))}
      </svg>
      <div className="relative flex h-full items-center justify-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-(--brand-accent) text-(--on-accent)">
          <Icon className="h-6 w-6" />
        </span>
      </div>
    </div>
  );
}
