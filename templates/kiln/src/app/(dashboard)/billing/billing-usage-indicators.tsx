interface UsageMetric {
  current: number;
  limit: number;
  percentage: number;
}

export interface UsageData {
  apiCallsMonthly: UsageMetric;
  apiKeysMax: UsageMetric;
  webhooksMax: UsageMetric;
  storageMb: UsageMetric;
}

interface UsageIndicatorsProps {
  usage: UsageData;
}

export function UsageIndicators({ usage }: UsageIndicatorsProps) {
  return (
    <div>
      <h2 className="mb-4 text-sm font-medium text-muted-foreground">Current Usage</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'API Calls', metric: usage.apiCallsMonthly, unit: '/mo' },
          { label: 'API Keys', metric: usage.apiKeysMax, unit: '' },
          { label: 'Webhooks', metric: usage.webhooksMax, unit: '' },
          { label: 'Storage', metric: usage.storageMb, unit: ' MB' },
        ].map(({ label, metric, unit }) => (
          <div key={label} className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">
              {metric.current.toLocaleString()}
              {unit}
              <span className="text-sm font-normal text-muted-foreground">
                {' '}
                / {metric.limit.toLocaleString()}
                {unit}
              </span>
            </p>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={`h-full rounded-full transition-all ${
                  metric.percentage > 90
                    ? 'bg-destructive'
                    : metric.percentage > 70
                      ? 'bg-warning'
                      : 'bg-primary'
                }`}
                style={{ width: `${Math.min(100, metric.percentage)}%` }}
              />
            </div>
            <p className="mt-1 text-right text-xs tabular-nums text-muted-foreground">
              {metric.percentage}%
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
