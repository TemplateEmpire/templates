import type { ReactNode } from "react";
import Link from "next/link";
import { Zap } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site";

interface AuthFormWrapperProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthFormWrapper({ title, subtitle, children, footer }: AuthFormWrapperProps) {
  return (
    <main id="main-content" className="min-h-screen flex items-center justify-center grid-bg px-4 py-16 relative overflow-hidden">
      {/* Ambient glow */}
      <div
        className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[300px] rounded-full blur-[100px] opacity-10 bg-(--brand-violet)"
        aria-hidden="true"
      />

      <div className="w-full max-w-sm relative">
        {/* Logo + heading */}
        <div className="text-center mb-8 animate-fade-up">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-(--text-primary) hover:text-(--brand-violet) transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--brand-violet) rounded"
          >
            <span className="w-7 h-7 rounded bg-(--brand-violet) flex items-center justify-center" aria-hidden="true">
              <Zap className="h-4 w-4 text-(--bg-deep)" />
            </span>
            <span className="text-lg font-bold">{SITE_CONFIG.name}</span>
          </Link>
          <h1 className="mt-4 text-xl font-bold text-(--text-primary)">{title}</h1>
          <p className="mt-1 text-sm text-(--text-secondary)">{subtitle}</p>
        </div>

        {/* Form panel */}
        <div className="panel p-6 animate-fade-up" style={{ animationDelay: "100ms" }}>
          {children}
        </div>

        {/* Footer links */}
        {footer && (
          <div className="animate-fade-in" style={{ animationDelay: "200ms" }}>
            {footer}
          </div>
        )}
      </div>
    </main>
  );
}

interface AuthFieldProps {
  id: string;
  label: string;
  type: string;
  autoComplete: string;
  placeholder: string;
  index: number;
  labelAction?: ReactNode;
}

export function AuthField({ id, label, type, autoComplete, placeholder, index, labelAction }: AuthFieldProps) {
  return (
    <div
      className="animate-fade-up"
      style={{ animationDelay: `${150 + index * 100}ms` }}
    >
      <div className="flex items-center justify-between mb-1.5">
        <label htmlFor={id} className="block text-sm font-medium text-(--text-secondary)">
          {label}
        </label>
        {labelAction}
      </div>
      <input
        id={id}
        type={type}
        autoComplete={autoComplete}
        required
        placeholder={placeholder}
        className="w-full px-3 py-2.5 rounded-lg bg-(--bg-elevated) border border-(--border-default) text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:outline-none focus:border-(--brand-violet) focus:ring-1 focus:ring-(--brand-violet) focus:shadow-[0_0_12px_var(--glow-focus)] transition-all"
      />
    </div>
  );
}

interface AuthSubmitProps {
  label: string;
  fieldCount: number;
}

export function AuthSubmit({ label, fieldCount }: AuthSubmitProps) {
  return (
    <div
      className="animate-fade-up"
      style={{ animationDelay: `${150 + fieldCount * 100}ms` }}
    >
      <button
        type="submit"
        className="mt-1 w-full py-2.5 rounded-lg bg-(--brand-violet) text-(--bg-deep) text-sm font-semibold hover:opacity-90 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-violet) transition-all"
      >
        {label}
      </button>
    </div>
  );
}
