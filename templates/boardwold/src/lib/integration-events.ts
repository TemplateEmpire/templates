export const USER_WEBHOOK_EVENTS = [
  'task.created',
  'task.updated',
  'task.comment_added',
  'task.checklist_updated',
  'task.attachment_added',
  'api_key.created',
  'api_key.revoked',
] as const;

export type UserWebhookEvent = (typeof USER_WEBHOOK_EVENTS)[number];
