export const WEBHOOK_EVENT_TYPES = [
  'ai.message.created',
  'ai.usage.threshold',
  'ai.conversation.exported',
  'api_key.created',
  'api_key.revoked',
] as const;

export type WebhookEventType = (typeof WEBHOOK_EVENT_TYPES)[number];
