"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Home, Search, BookOpen, MessageSquare, Sparkles } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { SITE_CONFIG } from "@/lib/site-config";

const SUGGESTED_LINKS = [
  { icon: Sparkles, label: "Features", href: "/#features", desc: `See what ${SITE_CONFIG.name} can do` },
  { icon: BookOpen, label: "Blog", href: "/blog/", desc: "Read our latest articles" },
  { icon: Search, label: "Pricing", href: "/pricing/", desc: "Find the right plan" },
  { icon: MessageSquare, label: "Contact", href: "/contact/", desc: "Get in touch with us" },
];

export default function NotFound() {
  const router = useRouter();
  return (
    <main id="main-content" className="noise-grain relative flex min-h-screen items-center justify-center overflow-hidden bg-(--bg-deep) px-6">
      <div className="hidden dark:block pointer-events-none absolute inset-0">
        <AmbientGlow centre={[0.5, 0.4]} radius={0.5} intensity={0.10} />
      </div>
      <div className="dark:hidden pointer-events-none absolute top-1/3 left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-(--brand-accent)/5 blur-[120px]" />

      <div className="relative w-full max-w-lg text-center animate-enter">
        <div className="mb-6 font-display text-[8rem] font-bold leading-none tracking-tighter sm:text-[12rem]">
          <span className="bg-gradient-to-b from-(--text-primary) to-(--text-tertiary) bg-clip-text text-transparent">
            404
          </span>
        </div>

        <h1 className="mb-3 font-display text-2xl font-bold text-(--text-primary) sm:text-3xl">
          Page not found
        </h1>

        <p className="mx-auto mb-8 max-w-sm text-(--text-secondary)">
          The page you&apos;re looking for doesn&apos;t exist or has been moved. Let&apos;s get you back on track.
        </p>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => { if (window.history.length > 1) window.history.back(); else router.push("/"); }}
            className="flex items-center gap-2 rounded-xl border border-tint/10 px-4 py-2.5 text-sm font-medium text-(--text-secondary) transition-colors hover:border-tint/20 hover:text-(--text-primary)"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl bg-(--brand-accent) px-4 py-2.5 text-sm font-medium text-(--on-accent) transition-colors hover:bg-(--brand-accent-hover)"
          >
            <Home className="h-4 w-4" />
            Home
          </Link>
        </div>

        <div className="mt-12">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--text-tertiary)">
            Or try one of these
          </p>
          <div className="grid grid-cols-2 gap-3">
            {SUGGESTED_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="group flex items-start gap-3 rounded-xl border border-tint/5 bg-(--bg-surface) p-4 text-left transition-all hover:border-(--brand-accent)/30 hover:shadow-[0_0_20px_var(--brand-glow)]"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-(--brand-accent)/10">
                  <link.icon className="h-4 w-4 text-(--brand-accent-text)" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-(--text-primary)">{link.label}</p>
                  <p className="text-xs text-(--text-tertiary)">{link.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
