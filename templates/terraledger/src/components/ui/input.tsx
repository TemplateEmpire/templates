import * as React from "react";

import { cn } from "@/lib/utils";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** When true, sets `aria-invalid` and switches the border + focus ring
      to the severity-error palette. Pair with a `<FieldError>` sibling
      (via `aria-describedby`) for the full validation pattern. */
  hasError?: boolean;
  /** Optional leading icon (e.g. `<Mail className="h-4 w-4" />`). The
      input's left padding adjusts to `pl-10` automatically. */
  leadingIcon?: React.ReactNode;
  /** Optional trailing slot — typically a password-reveal button or a
      validation-state indicator. The input's right padding adjusts to
      `pr-10` automatically. */
  trailingIcon?: React.ReactNode;
  /** Wraps `<input>` in a `<div className="relative">`. Defaults to true
      because leading/trailing icons require it. Set false if you need to
      compose your own wrapper (rare). */
  wrap?: boolean;
}

/**
 * text input — opinionated baseline with built-in:
 * - `aria-invalid` styling (red border + ring) driven by `hasError`
 * - Autofill colour override (see `globals.css` — Chrome's yellow
 *   autofill background is replaced with the kit's `--bg-elevated`)
 * - Consistent focus ring using the kit's brand accent
 * - Optional leading/trailing icon slots with automatic padding
 *
 * Pair with `<Label>` (htmlFor) and `<FieldError>` / `<FieldHelper>`
 * for the full validation pattern.
 */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input(
    { className, hasError, leadingIcon, trailingIcon, wrap = true, "aria-describedby": describedBy, "aria-invalid": ariaInvalid, ...props },
    ref,
  ) {
    const inputEl = (
      <input
        ref={ref}
        aria-describedby={describedBy}
        className={cn(
          "w-full rounded-xl border bg-[var(--bg-elevated)] py-2.5 text-sm",
          "text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]",
          "outline-none transition-[border-color,box-shadow]",
          "border-[color-mix(in_oklch,var(--text-primary)_12%,transparent)]",
          "focus:border-[var(--brand-accent)] focus:ring-2 focus:ring-[color-mix(in_oklch,var(--brand-accent)_30%,transparent)]",
          "aria-invalid:border-[color-mix(in_oklch,var(--severity-error)_60%,transparent)] aria-invalid:focus:ring-[color-mix(in_oklch,var(--severity-error)_30%,transparent)]",
          "disabled:cursor-not-allowed disabled:opacity-60",
          wrap && leadingIcon ? "pl-10" : "pl-4",
          wrap && trailingIcon ? "pr-10" : "pr-4",
          className,
        )}
        {...props}
        // When hasError is set, assert aria-invalid=true. When unset,
        // fall through to the consumer's value so form libraries that
        // set aria-invalid directly continue to work.
        aria-invalid={hasError ? true : ariaInvalid}
      />
    );

    if (!wrap) return inputEl;

    return (
      <div className="relative">
        {leadingIcon ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--text-tertiary)]"
          >
            {leadingIcon}
          </span>
        ) : null}
        {inputEl}
        {trailingIcon ? (
          <span className="absolute top-1/2 right-1 -translate-y-1/2 text-[var(--text-tertiary)]">
            {trailingIcon}
          </span>
        ) : null}
      </div>
    );
  },
);
Input.displayName = "Input";
