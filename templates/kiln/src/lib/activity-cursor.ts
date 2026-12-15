export interface ActivityCursor {
  createdAt: string;
  id?: string;
}

const CURSOR_SEPARATOR = '|';

export function encodeActivityCursor(activity: { createdAt: string; id: string }): string {
  return `${activity.createdAt}${CURSOR_SEPARATOR}${activity.id}`;
}

export function parseActivityCursor(value: string): ActivityCursor {
  const separatorIndex = value.lastIndexOf(CURSOR_SEPARATOR);
  if (separatorIndex === -1) {
    return { createdAt: value };
  }

  const createdAt = value.slice(0, separatorIndex);
  const id = value.slice(separatorIndex + 1);
  return id ? { createdAt, id } : { createdAt };
}

export function isValidActivityCursor(value: string): boolean {
  const cursor = parseActivityCursor(value);
  return Number.isFinite(Date.parse(cursor.createdAt)) && (!cursor.id || cursor.id.length <= 255);
}
