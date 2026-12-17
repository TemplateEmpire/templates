import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PageTransition } from "@/lib/gsap-toolkit";
import { AmbientGlow } from "@/components/ui/ambient-glow";

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="page-shell relative z-10 min-h-[100dvh]">
      {/* WebGL ambient glow — champagne hue top-right */}
      <AmbientGlow
        color={[0.52, 0.44, 0.28]}
        centre={[0.82, 0.08]}
        radius={[0.55, 0.45]}
        intensity={0.14}
        transparent
        className="!fixed !z-0 opacity-70"
      />
      {/* WebGL ambient glow — cool blue-indigo top-left */}
      <AmbientGlow
        color={[0.18, 0.22, 0.38]}
        centre={[0.12, 0.18]}
        radius={[0.48, 0.4]}
        intensity={0.12}
        transparent
        className="!fixed !z-0 opacity-60"
      />
      <SiteHeader />
      <main id="main-content">
        <PageTransition variant="crossfade" duration={0.6}>
          {children}
        </PageTransition>
      </main>
      <SiteFooter />
    </div>
  );
}
