import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-(--brand-accent) text-brand-accent-foreground shadow-lg hover:bg-(--brand-accent-hover)",
        outline: "border border-(--brand-accent-text)/40 bg-transparent text-foreground hover:bg-(--brand-accent-text)/10",
        ghost: "hover:bg-[var(--hover-bg)] text-foreground",
        link: "text-(--brand-accent-text) underline-offset-4 hover:underline",
        glass: "border border-(--border-primary) bg-(--bg-glass) text-foreground backdrop-blur-md shadow-sm hover:brightness-110",
        secondary: "bg-[var(--bg-surface)] text-foreground hover:bg-[var(--hover-bg)]",
      },
      size: {
        default: "min-h-11 px-5 py-2",
        sm: "min-h-11 rounded-md px-3 text-xs",
        lg: "h-12 rounded-lg px-8 text-base",
        xl: "h-14 rounded-xl px-10 text-lg font-semibold",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /**
   * Render the child element as the button instead of a `<button>` (Radix
   * `Slot`). Use to make an anchor or `next/link` look and behave like a
   * button; the variant/size classes are merged onto the child. When `true`
   * the `type` attribute is dropped (the child owns its own semantics).
   */
  asChild?: boolean;
}

/**
 * Primary action button. Variant (`default` | `outline` | `ghost` | `link` |
 * `glass` | `secondary`) and `size` are driven by `buttonVariants`; all colours
 * resolve from OKLCH brand tokens so a rebrand needs no component edits.
 * Defaults to `type="button"` to avoid accidental form submission. Forwards its
 * ref to the underlying element.
 */
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type = "button", ...props }, ref) => {
    const Comp = asChild ? Slot.Root : "button";
    return (
      <Comp
        type={asChild ? undefined : type}
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
