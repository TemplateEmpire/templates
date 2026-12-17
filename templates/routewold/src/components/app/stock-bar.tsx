import { cn } from "@/lib/utils";

interface StockBarProps {
  quantityOnHand: number;
  minStockLevel: number;
  maxStockLevel: number;
  className?: string;
}

export function StockBar({
  quantityOnHand,
  minStockLevel,
  maxStockLevel,
  className,
}: StockBarProps) {
  const percent = Math.min(
    100,
    Math.round((quantityOnHand / maxStockLevel) * 100),
  );
  const minPercent = Math.round((minStockLevel / maxStockLevel) * 100);

  const isCritical = quantityOnHand < minStockLevel;
  const isLow = quantityOnHand < minStockLevel * 1.5 && !isCritical;

  const fillColor = isCritical
    ? "bg-[var(--stock-critical)]"
    : isLow
      ? "bg-[var(--stock-low)]"
      : "bg-[var(--stock-healthy)]";

  return (
    <div className={cn("space-y-1.5", className)}>
      {/* Bar track */}
      <div
        className="relative h-2 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden"
        role="progressbar"
        aria-valuenow={quantityOnHand}
        aria-valuemin={0}
        aria-valuemax={maxStockLevel}
        aria-label={`Stock: ${quantityOnHand} of ${maxStockLevel}`}
      >
        {/* Fill */}
        <div
          className={cn("h-full rounded-full transition-all duration-500", fillColor)}
          style={{ width: `${percent}%` }}
        />
        {/* Min threshold marker */}
        <div
          className="absolute top-0 bottom-0 w-px bg-[var(--border-strong)]"
          style={{ left: `${minPercent}%` }}
          aria-label={`Minimum: ${minStockLevel}`}
        />
      </div>

      {/* Labels */}
      <div className="flex justify-between text-xs font-mono text-[var(--text-tertiary)]">
        <span>
          {isCritical ? (
            <span className="text-[var(--stock-critical)] font-semibold">
              {quantityOnHand} ⚠ below min
            </span>
          ) : isLow ? (
            <span className="text-[var(--stock-low)]">{quantityOnHand} low</span>
          ) : (
            <span>{quantityOnHand}</span>
          )}
        </span>
        <span>{maxStockLevel}</span>
      </div>
    </div>
  );
}
