import { cn } from '@/lib/utils';

export function GlassCard({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border/10 bg-gradient-to-br from-card/90 to-muted/60 p-6 shadow-sm backdrop-blur-md transition-all duration-400 hover:-translate-y-0.5 hover:shadow-md',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
