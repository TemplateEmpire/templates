'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';

// Social / Community auth form wrapper. No floating Card chrome (§13 anti-pattern ban);
// typography-led with Bricolage display headings, italic accent, rounded-full
// submit button. Pages compose this with <OAuthButtons /> themselves so the
// OAuth block can sit above or below the inputs depending on page.

interface AuthFormProps {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  submitLabel: string;
  onSubmit: () => Promise<void>;
  children: ReactNode;
  /** Extra content rendered inside the form after inputs + submit (OAuth row). */
  afterSubmit?: ReactNode;
  /** Small links at the bottom (forgot password, create account, etc). */
  footer?: ReactNode;
}

export function AuthForm({
  eyebrow,
  title,
  description,
  submitLabel,
  onSubmit,
  children,
  afterSubmit,
  footer,
}: AuthFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await onSubmit();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {eyebrow && (
        <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
          {eyebrow}
        </span>
      )}
      <h1 className="mt-2 font-display text-3xl leading-tight tracking-tight text-foreground sm:text-4xl">
        {title}
      </h1>
      {description && (
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {error}
          </div>
        )}
        {children}
        <Button
          type="submit"
          size="lg"
          className="w-full rounded-full text-base"
          disabled={loading}
        >
          {loading ? 'Just a moment…' : submitLabel}
        </Button>
        {afterSubmit}
      </form>

      {footer && (
        <div className="mt-8 text-center text-sm text-muted-foreground">{footer}</div>
      )}
    </div>
  );
}

// Shared panel used by confirmation / error screens so their visual language
// matches the form pages above.
export function AuthPanel({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      {eyebrow && (
        <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
          {eyebrow}
        </span>
      )}
      <h1 className="mt-2 font-display text-3xl leading-tight tracking-tight text-foreground sm:text-4xl">
        {title}
      </h1>
      <div className="mt-5 space-y-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
        {children}
      </div>
    </div>
  );
}
