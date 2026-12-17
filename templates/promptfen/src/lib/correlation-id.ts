import { v4 as uuidv4 } from 'uuid';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function generateCorrelationId(): string {
  return uuidv4();
}

export function isValidCorrelationId(id: string): boolean {
  return UUID_REGEX.test(id);
}
