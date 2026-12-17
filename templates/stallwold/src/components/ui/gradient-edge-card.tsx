import { cn } from '@/lib/utils';

interface GradientEdgeCardProps extends React.HTMLAttributes<HTMLDivElement> {
  accentColor?: string;
}

export function GradientEdgeCard({
  children,
  className,
  accentColor = 'var(--primary)',
  ...props
}: GradientEdgeCardProps) {
  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm transition-colors duration-400 hover:border-border/60',
        className,
      )}
      {...props}
    >
      <div
        className="absolute inset-x-0 top-0 h-[2px] transition-all duration-400 group-hover:h-[3px]"
        style={{
          background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)`,
        }}
      />
      {children}
    </div>
  );
}
