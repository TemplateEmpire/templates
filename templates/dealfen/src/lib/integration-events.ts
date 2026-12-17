export const USER_WEBHOOK_EVENTS = [
  'crm.deal.created',
  'crm.deal.updated',
  'crm.email.sent',
  'api_key.created',
  'api_key.revoked',
] as const;

export type UserWebhookEvent = (typeof USER_WEBHOOK_EVENTS)[number];
