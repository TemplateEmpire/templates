import * as React from "react";

import { cn } from "@/lib/utils";

interface FieldMessageProps extends React.HTMLAttributes<HTMLParagraphElement> {
  id: string;
}

/**
 * Inline error message paired with an `<Input hasError>` via
 * `aria-describedby={errorId}`. Sets `role="alert"` so the error is
 * announced when it appears.
 */
export const FieldError = React.forwardRef<HTMLParagraphElement, FieldMessageProps>(
  function FieldError({ className, ...props }, ref) {
    return (
      <p
        ref={ref}
        className={cn(
          "mt-1.5 text-xs text-[var(--severity-error)]",
          className,
        )}
        {...props}
        // role + aria-live are asserted AFTER {...props} so consumers
        // can't override the alert semantics
        role="alert"
        aria-live="assertive"
      />
    );
  },
);

/**
 * Inline helper text paired with an `<Input>` via `aria-describedby={
 * helperId}`. Use for hints like "We'll never share your email."
 */
export const FieldHelper = React.forwardRef<HTMLParagraphElement, FieldMessageProps>(
  function FieldHelper({ className, ...props }, ref) {
    return (
      <p
        ref={ref}
        className={cn(
          "mt-1.5 text-xs text-[var(--text-tertiary)]",
          className,
        )}
        {...props}
      />
    );
  },
);
FieldError.displayName = "FieldError";
FieldHelper.displayName = "FieldHelper";
