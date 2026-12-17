// OpenAPI 3.1 specification for the Promptfen AI Assistant API.
//
// Extracted from app/api/docs/route.ts so the route handler stays under the
// 400-line code-standard limit (P2-04). This file itself exceeds 400 lines -
// it is a single declarative data structure analogous to a Drizzle schema, so
// the file-length limit is intentionally exempted. Splitting by tag would add
// plumbing without changing the produced spec.
//
// Imported and merged with a runtime-resolved `servers` block by the GET handler.

export const openApiSpec = {
  openapi: '3.1.0',
  info: {
    title: 'Promptfen AI Assistant API',
    version: '1.0.0',
    description:
      'Promptfen AI Assistant API. Authentication, user management, and platform services.',
  },
  servers: [] as { url: string; description: string }[],
  paths: {
    '/health': {
      get: {
        tags: ['System'],
        summary: 'Health check',
        responses: { '200': { description: 'Healthy', content: { 'application/json': { schema: { type: 'object', properties: { status: { type: 'string' }, timestamp: { type: 'string' } } } } } } },
      },
    },
    '/ready': {
      get: {
        tags: ['System'],
        summary: 'Readiness check (database connectivity)',
        responses: {
          '200': { description: 'Ready' },
          '503': { description: 'Not ready' },
        },
      },
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new account',
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['email', 'password', 'name'], properties: { email: { type: 'string', format: 'email' }, password: { type: 'string', minLength: 12 }, name: { type: 'string', maxLength: 100 } } } } } },
        responses: {
          '201': { description: 'Account created with tokens' },
          '400': { description: 'Validation error' },
          '409': { description: 'Email already registered' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Sign in with email and password',
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['email', 'password'], properties: { email: { type: 'string', format: 'email' }, password: { type: 'string' } } } } } },
        responses: {
          '200': { description: 'Tokens returned' },
          '401': { description: 'Invalid credentials' },
        },
      },
    },
    '/api/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Sign out',
        description:
          'Clears the refresh cookie even when access token is missing/expired. If bearer auth is present, server sessions are revoked as well.',
        responses: { '200': { description: 'Logged out' } },
      },
    },
    '/api/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Refresh access token',
        description:
          'Reads the refresh token only from the httpOnly cookie (set during login/register). JSON body refresh tokens are not accepted.',
        responses: {
          '200': { description: 'New access token returned, new refresh token set as httpOnly cookie' },
          '401': { description: 'Invalid or expired refresh token' },
        },
      },
    },
    '/api/auth/forgot-password': {
      post: {
        tags: ['Auth'],
        summary: 'Request password reset email',
        description: 'Always returns 200 to prevent email enumeration.',
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['email'], properties: { email: { type: 'string', format: 'email' } } } } } },
        responses: { '200': { description: 'If the email exists, a reset link was sent' } },
      },
    },
    '/api/auth/reset-password': {
      post: {
        tags: ['Auth'],
        summary: 'Reset password with token',
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['token', 'password'], properties: { token: { type: 'string' }, password: { type: 'string', minLength: 12 } } } } } },
        responses: {
          '200': { description: 'Password reset successful' },
          '400': { description: 'Invalid or expired token' },
        },
      },
    },
    '/api/auth/magic-link/request': {
      post: {
        tags: ['Auth'],
        summary: 'Request a magic link email',
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['email'], properties: { email: { type: 'string', format: 'email' } } } } } },
        responses: { '200': { description: 'Magic link sent if account exists' } },
      },
    },
    '/api/auth/magic-link/verify': {
      get: {
        tags: ['Auth'],
        summary: 'Redirect browser magic-link clicks to the confirmation page',
        parameters: [
          { name: 'token', in: 'query', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '307': { description: 'Redirect to /magic-link/verify without consuming the token' },
          '400': { description: 'Missing token' },
        },
      },
      post: {
        tags: ['Auth'],
        summary: 'Verify magic link token and sign in',
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['token'], properties: { token: { type: 'string' } } } } } },
        responses: {
          '200': { description: 'Tokens returned and refresh cookie set' },
          '400': { description: 'Invalid or expired token' },
        },
      },
    },
    '/api/auth/verify-email': {
      post: {
        tags: ['Auth'],
        summary: 'Verify email address with token',
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['token'], properties: { token: { type: 'string' } } } } } },
        responses: {
          '200': { description: 'Email verified' },
          '400': { description: 'Invalid or expired token' },
        },
      },
    },
    '/api/auth/resend-verification': {
      post: {
        tags: ['Auth'],
        summary: 'Resend email verification',
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['email'], properties: { email: { type: 'string', format: 'email' } } } } } },
        responses: { '200': { description: 'Verification email sent if applicable' } },
      },
    },
    '/api/auth/oauth/google': {
      get: {
        tags: ['OAuth'],
        summary: 'Redirect to Google OAuth consent',
        responses: { '302': { description: 'Redirect to Google' } },
      },
    },
    '/api/auth/oauth/google/callback': {
      get: {
        tags: ['OAuth'],
        summary: 'Google OAuth callback',
        parameters: [
          { name: 'code', in: 'query', required: true, schema: { type: 'string' } },
          { name: 'state', in: 'query', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: 'Tokens (API client)' },
          '302': { description: 'Redirect to dashboard (browser)' },
        },
      },
    },
    '/api/auth/oauth/github': {
      get: {
        tags: ['OAuth'],
        summary: 'Redirect to GitHub OAuth',
        responses: { '302': { description: 'Redirect to GitHub' } },
      },
    },
    '/api/auth/oauth/github/callback': {
      get: {
        tags: ['OAuth'],
        summary: 'GitHub OAuth callback',
        parameters: [
          { name: 'code', in: 'query', required: true, schema: { type: 'string' } },
          { name: 'state', in: 'query', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: 'Tokens (API client)' },
          '302': { description: 'Redirect to dashboard (browser)' },
        },
      },
    },
    '/api/users/me': {
      get: {
        tags: ['Users'],
        summary: 'Get current user profile',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'User profile' } },
      },
      patch: {
        tags: ['Users'],
        summary: 'Update profile (name, email, bio)',
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { name: { type: 'string', maxLength: 100 }, email: { type: 'string', format: 'email', maxLength: 255 }, bio: { type: 'string', maxLength: 500 } } } } } },
        responses: { '200': { description: 'Updated profile' } },
      },
      delete: {
        tags: ['Users'],
        summary: 'Delete account (legacy email-confirmation alias)',
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['confirmEmail'], properties: { confirmEmail: { type: 'string', format: 'email', description: 'Must match account email' } } } } } },
        responses: { '200': { description: 'Account scheduled for soft deletion' } },
      },
    },
    '/api/users/me/password': {
      patch: {
        tags: ['Users'],
        summary: 'Change password',
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['currentPassword', 'newPassword'], properties: { currentPassword: { type: 'string' }, newPassword: { type: 'string', minLength: 12 } } } } } },
        responses: {
          '200': { description: 'Password changed, other sessions revoked' },
          '400': { description: 'Current password incorrect or OAuth-only account' },
        },
      },
    },
    '/api/users/me/avatar': {
      post: {
        tags: ['Users'],
        summary: 'Upload avatar image',
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'multipart/form-data': { schema: { type: 'object', properties: { avatar: { type: 'string', format: 'binary' } } } } } },
        responses: {
          '200': { description: 'Avatar uploaded' },
          '400': { description: 'Invalid file type or size' },
        },
      },
    },
    '/api/users/me/accounts': {
      get: {
        tags: ['Users'],
        summary: 'List connected OAuth accounts',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Connected accounts list' } },
      },
    },
    '/api/users/me/accounts/{provider}': {
      delete: {
        tags: ['Users'],
        summary: 'Disconnect an OAuth provider',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'provider', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '204': { description: 'Provider disconnected' },
          '422': { description: 'Cannot unlink last authentication method' },
        },
      },
    },
    // AI Workspace
    '/api/ai/conversations': {
      get: {
        tags: ['AI'],
        summary: 'List AI conversations',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' } },
        ],
        responses: { '200': { description: 'Conversation list' } },
      },
      post: {
        tags: ['AI'],
        summary: 'Create an AI conversation',
        security: [{ bearerAuth: [] }],
        responses: { '201': { description: 'Conversation created' } },
      },
    },
    '/api/ai/conversations/{id}': {
      get: {
        tags: ['AI'],
        summary: 'Get an AI conversation and messages',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Conversation detail' } },
      },
      patch: {
        tags: ['AI'],
        summary: 'Update AI conversation settings',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Conversation updated' } },
      },
      delete: {
        tags: ['AI'],
        summary: 'Delete an AI conversation',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Conversation deleted' } },
      },
    },
    '/api/ai/conversations/{id}/messages': {
      post: {
        tags: ['AI'],
        summary: 'Send a user message and generate the assistant response',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          '201': { description: 'Assistant response returned with usage metadata' },
          '402': { description: 'Monthly token limit exceeded' },
        },
      },
    },
    '/api/ai/conversations/{id}/messages/{messageId}': {
      patch: {
        tags: ['AI'],
        summary: 'Edit a conversation message',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
          { name: 'messageId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: { '200': { description: 'Message updated' } },
      },
    },
    '/api/ai/conversations/{id}/regenerate': {
      post: {
        tags: ['AI'],
        summary: 'Regenerate the latest assistant response',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '201': { description: 'Regenerated assistant response' } },
      },
    },
    '/api/ai/conversations/{id}/export': {
      get: {
        tags: ['AI'],
        summary: 'Export a conversation',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
          { name: 'format', in: 'query', schema: { type: 'string', enum: ['markdown', 'json', 'text'] } },
        ],
        responses: { '200': { description: 'Conversation export' } },
      },
    },
    '/api/ai/models': {
      get: {
        tags: ['AI'],
        summary: 'List the models on offer, and whether each provider has a key',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Model list with provider readiness' } },
      },
    },
    '/api/ai/prompts': {
      get: {
        tags: ['AI'],
        summary: 'List prompt templates',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Prompt template list' } },
      },
      post: {
        tags: ['AI'],
        summary: 'Create a prompt template',
        security: [{ bearerAuth: [] }],
        responses: { '201': { description: 'Prompt template created' } },
      },
    },
    '/api/ai/prompts/{id}': {
      patch: {
        tags: ['AI'],
        summary: 'Update a prompt template',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Prompt template updated' } },
      },
      delete: {
        tags: ['AI'],
        summary: 'Delete a prompt template',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Prompt template deleted' } },
      },
    },
    '/api/ai/usage': {
      get: {
        tags: ['AI'],
        summary: 'Get AI token usage and monthly limit status',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Usage summary' } },
      },
    },
    '/api/ai/health': {
      get: {
        tags: ['AI'],
        summary: 'Show which AI providers have a key set',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Provider health status' } },
      },
    },
    // Analytics
    '/api/analytics/overview': {
      get: {
        tags: ['Analytics'],
        summary: 'Get traffic overview metrics',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'period', in: 'query', schema: { type: 'string', enum: ['7d', '30d', '90d'] } }],
        responses: { '200': { description: 'Traffic overview' } },
      },
    },
    '/api/analytics/pages': {
      get: {
        tags: ['Analytics'],
        summary: 'Get top pages table data',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'period', in: 'query', schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
        ],
        responses: { '200': { description: 'Pages list with pagination' } },
      },
    },
    '/api/analytics/sources': {
      get: {
        tags: ['Analytics'],
        summary: 'Get traffic sources breakdown',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'period', in: 'query', schema: { type: 'string' } }],
        responses: { '200': { description: 'Traffic sources' } },
      },
    },
    '/api/analytics/export': {
      get: {
        tags: ['Analytics'],
        summary: 'Export analytics data as CSV',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'period', in: 'query', schema: { type: 'string' } },
          { name: 'format', in: 'query', schema: { type: 'string', enum: ['csv'] } },
        ],
        responses: { '200': { description: 'CSV file download' } },
      },
    },
    // Notifications
    '/api/notifications': {
      get: {
        tags: ['Notifications'],
        summary: 'List user notifications',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'unread', in: 'query', schema: { type: 'boolean' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
          { name: 'cursor', in: 'query', schema: { type: 'string' } },
        ],
        responses: { '200': { description: 'Notifications with unread count' } },
      },
    },
    '/api/notifications/{id}/read': {
      patch: {
        tags: ['Notifications'],
        summary: 'Mark a notification as read',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '204': { description: 'Marked as read' } },
      },
    },
    '/api/notifications/read-all': {
      post: {
        tags: ['Notifications'],
        summary: 'Mark all notifications as read',
        security: [{ bearerAuth: [] }],
        responses: { '204': { description: 'All marked as read' } },
      },
    },
    // Settings
    '/api/settings/notifications': {
      get: {
        tags: ['Settings'],
        summary: 'Get notification preferences',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Notification preferences list' } },
      },
      patch: {
        tags: ['Settings'],
        summary: 'Update notification preferences',
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['preferences'], properties: { preferences: { type: 'array', items: { type: 'object', properties: { type: { type: 'string' }, emailEnabled: { type: 'boolean' }, inAppEnabled: { type: 'boolean' } } } } } } } } },
        responses: { '200': { description: 'Updated preferences' } },
      },
    },
    // API Keys
    '/api/api-keys': {
      get: {
        tags: ['Integrations'],
        summary: 'List API keys',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'API keys list' } },
      },
      post: {
        tags: ['Integrations'],
        summary: 'Create a new API key',
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['name'], properties: { name: { type: 'string', maxLength: 100 } } } } } },
        responses: {
          '201': { description: 'API key created (key shown once)' },
          '402': { description: 'Plan limit reached' },
        },
      },
    },
    '/api/api-keys/{id}': {
      delete: {
        tags: ['Integrations'],
        summary: 'Revoke an API key',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '204': { description: 'API key revoked' } },
      },
    },
    // Webhooks (User)
    '/api/webhooks/user': {
      get: {
        tags: ['Webhooks'],
        summary: 'List user webhook registrations',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Webhooks list' } },
      },
      post: {
        tags: ['Webhooks'],
        summary: 'Register a webhook endpoint',
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['url', 'events'], properties: { url: { type: 'string', format: 'uri' }, events: { type: 'array', items: { type: 'string' } } } } } } },
        responses: {
          '201': { description: 'Webhook created (secret shown once)' },
        },
      },
    },
    '/api/webhooks/user/{id}': {
      patch: {
        tags: ['Webhooks'],
        summary: 'Update webhook configuration',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { url: { type: 'string', format: 'uri' }, events: { type: 'array', items: { type: 'string' } }, active: { type: 'boolean' } } } } } },
        responses: { '200': { description: 'Updated webhook' } },
      },
      delete: {
        tags: ['Webhooks'],
        summary: 'Delete a webhook',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '204': { description: 'Webhook deleted' } },
      },
    },
    '/api/webhooks/user/{id}/deliveries': {
      get: {
        tags: ['Webhooks'],
        summary: 'Get webhook delivery history',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
          { name: 'cursor', in: 'query', schema: { type: 'string' } },
        ],
        responses: { '200': { description: 'Delivery history' } },
      },
    },
    '/api/webhooks/user/{id}/test': {
      post: {
        tags: ['Webhooks'],
        summary: 'Send a test payload to webhook',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Test delivery result' } },
      },
    },
    // Integrations
    '/api/integrations/status': {
      get: {
        tags: ['Integrations'],
        summary: 'Get integration status for all configured services',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Integration statuses' } },
      },
    },
    // Audit Logs
    '/api/audit-logs': {
      get: {
        tags: ['Audit'],
        summary: 'Get audit log entries',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'action', in: 'query', schema: { type: 'string' } },
          { name: 'entityType', in: 'query', schema: { type: 'string' } },
          { name: 'from', in: 'query', schema: { type: 'string', format: 'date-time' } },
          { name: 'to', in: 'query', schema: { type: 'string', format: 'date-time' } },
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
        ],
        responses: { '200': { description: 'Audit log entries with pagination' } },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  tags: [
    { name: 'System', description: 'Health and readiness endpoints' },
    { name: 'Auth', description: 'Authentication flows (register, login, password reset, magic link)' },
    { name: 'OAuth', description: 'Social login (Google, GitHub)' },
    { name: 'Users', description: 'User profile and account management' },
    { name: 'AI', description: 'Promptfen conversations, messages, prompt library, models, usage, and provider health' },
    { name: 'Analytics', description: 'Traffic analytics and data export' },
    { name: 'Notifications', description: 'User notification management' },
    { name: 'Settings', description: 'User settings and preferences' },
    { name: 'Integrations', description: 'API keys and integration status' },
    { name: 'Webhooks', description: 'User webhook management' },
    { name: 'Audit', description: 'Audit log entries' },
  ],
};
