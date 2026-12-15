export function normalizeBooleanEnv(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  if (!trimmed) return '';
  return trimmed.replace(/^['"]|['"]$/g, '').toLowerCase();
}

export function isTruthyEnv(value: unknown): boolean {
  const normalized = normalizeBooleanEnv(value);
  return normalized === 'true' || normalized === '1';
}
