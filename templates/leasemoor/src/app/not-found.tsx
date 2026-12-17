import Link from "next/link";
import { Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div
      className="min-h-dvh flex items-center justify-center px-4"
      style={{ background: "var(--bg-deep)" }}
    >
      <div className="text-center max-w-md">
        {/* Large 404 text */}
        <p
          className="font-display font-bold text-[120px] leading-none mb-0 select-none"
          style={{
            background: "linear-gradient(135deg, var(--brand-accent) 0%, var(--brand-accent-hover) 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
          aria-hidden="true"
        >
          404
        </p>
        <h1
          className="font-display text-2xl font-bold mb-3 -mt-2"
          style={{ color: "var(--text-primary)" }}
        >
          Page not found
        </h1>
        <p className="text-sm mb-8 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          The listing you&apos;re looking for has either been removed, expired, or doesn&apos;t
          exist. Let&apos;s get you back on track.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/">
            <Button size="lg">
              <Home size={16} aria-hidden="true" />
              Back to home
            </Button>
          </Link>
          <Link href="/dashboard/">
            <Button size="lg" variant="outline">
              Open dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
