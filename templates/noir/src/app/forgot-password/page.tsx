import type { Metadata } from "next";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/layout/site-shell";
import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Request a password reset link for your Noir account.",
};

export default function ForgotPasswordPage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
          <Reveal as="div" className="space-y-4">
            <p className="eyebrow">Account recovery</p>
            <h1 className="section-title">Reset your password to regain access to orders, saved pieces, and checkout.</h1>
            <p className="text-base leading-8 text-muted-foreground">
              Enter your email address and we will send a secure reset link. The link expires after 30 minutes and can only be used once.
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="cut-panel p-8 lg:p-10">
              <div className="grid gap-4">
                <Input type="email" placeholder="Email address" aria-label="Email address" />
                <Button size="lg">Send reset link</Button>
                <Button size="lg" variant="secondary">Back to login</Button>
              </div>
              <p className="mt-6 text-sm text-muted-foreground">
                Remember your password? <Link href="/login/" className="text-primary">Sign in</Link>
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </SiteShell>
  );
}
