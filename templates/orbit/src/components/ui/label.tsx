import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * form label — consistent visual rhythm across every form
 * in the kit (auth pages, contact, settings, account forms).
 *
 * Pairs with `<Input>` via `htmlFor` / `id`. For an inline action
 * (e.g. "Forgot password?") next to the label text, wrap label +
 * action in a `<div className="mb-1.5 flex items-center
 * justify-between">` and pass `className="mb-0"` to suppress the
 * default bottom margin.
 */
export const Label = React.forwardRef<HTMLLabelElement, React.LabelHTMLAttributes<HTMLLabelElement>>(
  function Label({ className, ...props }, ref) {
    return (
      // jsx-a11y/label-has-associated-control can't statically verify the
      // consumer's `htmlFor` because the input is rendered in a sibling
      // tree. The runtime contract is "always pass htmlFor" — see the
      // login / register / contact pages for canonical usage.
      // eslint-disable-next-line jsx-a11y/label-has-associated-control
      <label
        ref={ref}
        className={cn(
          "mb-1.5 block text-sm font-medium text-[var(--text-secondary)]",
          className,
        )}
        {...props}
      />
    );
  },
);
Label.displayName = "Label";
