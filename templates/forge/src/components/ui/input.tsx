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
      `pr-10` automatically. The wrapper does NOT set
      `pointer-events: none`, so an interactive child (e.g. button) is
      clickable. For a purely-decorative indicator pass an `aria-hidden`
      element. */
  trailingIcon?: React.ReactNode;
  /** Classes for the wrapper `<div>` that holds the icon slots. Use this
      for layout/positioning classes (e.g. `md:col-span-2`) — the
      `className` prop targets the inner `<input>`. Has no effect when
      `wrap={false}`. */
  wrapperClassName?: string;
  /** Wraps `<input>` in a `<div className="relative">`. Defaults to true
      because leading/trailing icons require it. Set false if you need to
      compose your own wrapper (rare). */
  wrap?: boolean;
}

/**
 * Text input — opinionated baseline with built-in:
 * - `aria-invalid` styling (red border) driven by `hasError`
 * - Autofill colour override (see `globals.css` — Chrome's yellow
 *   autofill background is replaced with the kit's `--bg-elevated`)
 * - Optional leading/trailing icon slots with automatic padding
 *
 * The focus ring is supplied by the kit's global `input:focus` rule in
 * `globals.css` (and the `aria-invalid="true":focus` override), not by
 * Tailwind `ring-*` classes — the global box-shadow rules would mask
 * inline ring utilities anyway, so the primitive doesn't carry them.
 *
 * Pair with `<Label>` (htmlFor) and `<FieldError>` / `<FieldHelper>`
 * for the full validation pattern. See the test plan in this kit's
 * README for an adoption checklist.
 */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input(
    { className, wrapperClassName, hasError, leadingIcon, trailingIcon, wrap = true, "aria-describedby": describedBy, ...props },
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
          "focus:border-[var(--brand-accent)]",
          "aria-invalid:border-[color-mix(in_oklch,var(--severity-error)_60%,transparent)]",
          "disabled:cursor-not-allowed disabled:opacity-60",
          leadingIcon ? "pl-10" : "pl-4",
          trailingIcon ? "pr-10" : "pr-4",
          className,
        )}
        {...props}
        // aria-invalid is asserted AFTER {...props} so consumers can't
        // accidentally override the validation contract via spread
        // pattern on Skeleton).
        // Consumers who genuinely need a different value can use the
        // `hasError={false}` escape hatch + bypass this primitive.
        aria-invalid={hasError ? true : undefined}
      />
    );

    if (!wrap) return inputEl;

    return (
      <div className={cn("relative", wrapperClassName)}>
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
