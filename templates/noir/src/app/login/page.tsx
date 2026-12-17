import type { Metadata } from "next";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/layout/site-shell";
import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your Noir account to access orders, saved pieces, and bag recovery.",
};

export default function LoginPage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
          <Reveal as="div" className="space-y-4">
            <p className="eyebrow">Sign in</p>
            <h1 className="section-title">Welcome back.</h1>
            <p className="text-base leading-8 text-muted-foreground">See your orders, saved pieces and repair requests in one place.</p>
          </Reveal>
          <Reveal delay={0.15}>
          <div className="cut-panel p-8 lg:p-10">
            <div className="grid gap-4">
              <Input type="email" placeholder="Email address" aria-label="Email address" />
              <Input type="password" placeholder="Password" aria-label="Password" />
              <Button size="lg">Sign in</Button>
              <Button asChild size="lg" variant="secondary">
                <Link href="/forgot-password/">Forgotten your password?</Link>
              </Button>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              No account yet? <Link href="/register/" className="text-primary">Create one</Link>
            </p>
          </div>
          </Reveal>
        </div>
      </section>
    </SiteShell>
  );
}
