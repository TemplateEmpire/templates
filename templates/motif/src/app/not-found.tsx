import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/ui/magnetic";

export default function NotFound() {
  return (
    <SiteShell>
      <div className="min-h-dvh flex items-center justify-center px-5 py-20">
        <div className="max-w-2xl text-center">
          <p
            className="text-[var(--text-tertiary)] text-[length:var(--fs-xs)] uppercase mb-10"
            style={{ letterSpacing: "var(--tracking-label)" }}
          >
            404: Lost signal
          </p>
          <h1
            className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] mb-8"
            style={{
              fontSize: "var(--fs-5xl)",
              lineHeight: 0.9,
              letterSpacing: "var(--tracking-display)",
            }}
          >
            Nothing <span style={{ color: "var(--accent)" }}>here</span>.
          </h1>
          <p className="text-[var(--text-secondary)] text-[length:var(--fs-lg)] leading-relaxed max-w-md mx-auto mb-12">
            The page you were looking for has moved, or never existed.
          </p>
          <Magnetic strength={0.3} radius={140}>
            <Button asChild size="lg">
              <Link href="/">
                <ArrowLeft size={16} aria-hidden="true" />
                Back to the work
              </Link>
            </Button>
          </Magnetic>
        </div>
      </div>
    </SiteShell>
  );
}
