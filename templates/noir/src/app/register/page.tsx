import type { Metadata } from "next";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/layout/site-shell";
import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create an Noir account for saved pieces, faster checkout, and order tracking.",
};

export default function RegisterPage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
          <Reveal as="div" className="space-y-4">
            <p className="eyebrow">Create account</p>
            <h1 className="section-title">Keep track of what you own.</h1>
            <p className="text-base leading-8 text-muted-foreground">An account keeps your orders, saved pieces and repair history together. You can still check out without one.</p>
          </Reveal>
          <Reveal delay={0.15}>
          <div className="cut-panel p-8 lg:p-10">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input placeholder="First name" aria-label="First name" />
              <Input placeholder="Last name" aria-label="Last name" />
              <Input placeholder="Email address" type="email" className="sm:col-span-2" aria-label="Email address" />
              <Input placeholder="City" aria-label="City" />
              <Input placeholder="Primary interest" aria-label="Primary interest" />
              <Input placeholder="Password" type="password" className="sm:col-span-2" aria-label="Password" />
            </div>
            <div className="mt-6 grid gap-3">
              <Button size="lg">Create account</Button>
              <Button size="lg" variant="secondary">Join new-drop alerts</Button>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              Already registered? <Link href="/login/" className="text-primary">Return to login</Link>
            </p>
          </div>
          </Reveal>
        </div>
      </section>
    </SiteShell>
  );
}
