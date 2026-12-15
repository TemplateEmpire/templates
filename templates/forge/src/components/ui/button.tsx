import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  /* `transition-[colors,opacity,box-shadow,transform]` enumerates only the
     GPU-compositable properties the variants actually change. Using
     `transition-all` animated non-compositor properties too (e.g. border
     or background-image edges), which cost full paints on hover. */
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-[color,background-color,border-color,opacity,box-shadow,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-(--brand-accent) text-(--bg-deep) shadow-lg hover:opacity-90",
        outline: "border border-(--brand-accent-text)/40 bg-transparent text-foreground hover:bg-(--brand-accent-text)/10",
        ghost: "hover:bg-[var(--hover-bg)] text-foreground",
        link: "text-(--brand-accent) underline-offset-4 hover:underline",
        glass: "border border-(--border-primary) bg-(--bg-glass) text-foreground backdrop-blur-md shadow-sm hover:brightness-110",
        secondary: "bg-[var(--bg-surface)] text-foreground hover:bg-[var(--hover-bg)]",
      },
      size: {
        /* All sizes meet WCAG SC 2.5.8 (min 24×24 CSS px) and Apple HIG / Material
           recommendation of 44×44. `sm` stays compact but now has enough padding
           to exceed the 24 px SC 2.5.8 minimum; use `default` or larger for any
           button that must also meet the 44 px touch-target guideline. */
        default: "h-11 px-5 py-2",
        sm: "h-9 rounded-md px-3 text-xs",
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

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type = "button", ...props }, ref) => {
    const Comp = asChild ? Slot.Root : "button";
    return <Comp type={asChild ? undefined : type} className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
