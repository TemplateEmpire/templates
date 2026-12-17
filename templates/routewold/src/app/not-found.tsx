import Link from "next/link";
import { Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";

export default function NotFound() {
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center bg-[var(--bg-deep)] px-4 text-center">
      {/* Logo */}
      <div className="flex items-center justify-center gap-2.5 mb-10">
        <span className="flex items-center justify-center size-9 rounded-xl bg-[var(--accent)] shadow-[0_0_20px_var(--accent-glow)]">
          <Truck className="size-5 text-[var(--accent-foreground)]" aria-hidden="true" />
        </span>
        <span className="font-bold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-xl)" }}>
          {SITE.name}
        </span>
      </div>

      {/* 404 */}
      <p
        className="font-black tabular-nums bg-gradient-to-b from-[var(--text-primary)] to-[var(--text-tertiary)] bg-clip-text text-transparent select-none"
        style={{ fontSize: "clamp(5rem, 20vw, 10rem)", lineHeight: 1 }}
        aria-hidden="true"
      >
        404
      </p>

      <h1
        className="font-bold text-[var(--text-primary)] mt-4 mb-2"
        style={{ fontSize: "var(--fs-2xl)" }}
      >
        Route not found
      </h1>
      <p className="text-[var(--text-secondary)] max-w-xs mb-8" style={{ fontSize: "var(--fs-base)" }}>
        Looks like this shipment went off-course. The page you&apos;re looking for doesn&apos;t exist.
      </p>

      <div className="flex flex-col sm:flex-row gap-3 items-center">
        <Button asChild variant="default" size="lg">
          <Link href="/">Back to Home</Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/app/">Fleet Dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
