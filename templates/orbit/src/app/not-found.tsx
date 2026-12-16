import Link from "next/link";
import { Zap } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[var(--bg-deep)] flex flex-col items-center justify-center text-center px-4">
      {/* Gradient 404 */}
      <p
        className="text-[120px] md:text-[160px] font-black leading-none tracking-tighter mb-2"
        style={{
          background: "linear-gradient(135deg, var(--brand-accent-solid) 0%, var(--brand-teal) 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        404
      </p>

      <h1 className="text-xl font-bold text-[var(--text-primary)] mb-2">Page not found</h1>
      <p className="text-sm text-[var(--text-secondary)] max-w-sm mb-8">
        The page you&apos;re looking for doesn&apos;t exist or was moved. Double-check the URL or head back home.
      </p>

      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand-accent-solid)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-accent-hover)] transition-colors"
        >
          <Zap size={14} />
          Back to home
        </Link>
        <Link
          href="/app/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
        >
          Go to app
        </Link>
      </div>
    </div>
  );
}
