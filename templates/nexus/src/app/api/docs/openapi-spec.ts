// OpenAPI 3.1 specification for the Nexus Admin Dashboard API.
//
// Imported by app/api/docs/route.ts, which injects the runtime `servers` block.

export const openApiSpec = {
  openapi: '3.1.0',
  info: {
    title: 'Nexus Admin Dashboard API',
    version: '1.23.3',
    description:
      'Invite-only admin dashboard API with auth, RBAC, user management, data tables, audit logs, compliance, webhooks, uploads, and system settings.',
  },
  servers: [] as { url: string; description: string }[],
  paths: {
    '/health': {
      get: {
        tags: ['System'],
        summary: 'Liveness check',
        responses: { '200': { description: 'Healthy' } },
      },
    },
    '/ready': {
      get: {
        tags: ['System'],
        summary: 'Database readiness check',
        responses: {
          '200': { description: 'Ready' },
          '503': { description: 'Not ready' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Sign in with email and password',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } } },
        responses: {
          '200': { description: 'Access token returned and refresh cookie set' },
          '401': { description: 'Invalid credentials' },
          '423': { description: 'Account locked or suspended' },
        },
      },
    },
    '/api/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Sign out and clear refresh cookie',
        responses: { '200': { description: 'Logged out' } },
      },
    },
    '/api/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Refresh access token from httpOnly cookie',
        responses: {
          '200': { description: 'New access token returned' },
          '401': { description: 'Invalid or expired refresh token' },
        },
      },
    },
    '/api/auth/forgot-password': {
      post: {
        tags: ['Auth'],
        summary: 'Request a password reset email',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/EmailRequest' } } } },
        responses: { '200': { description: 'Always returned to prevent email enumeration' } },
      },
    },
    '/api/auth/reset-password': {
      post: {
        tags: ['Auth'],
        summary: 'Reset password with token',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/TokenPasswordRequest' } } } },
        responses: {
          '200': { description: 'Password reset successful' },
          '400': { description: 'Invalid or expired token' },
        },
      },
    },
    '/api/auth/invite/accept': {
      post: {
        tags: ['Auth'],
        summary: 'Accept an admin invitation and set a password',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/TokenPasswordRequest' } } } },
        responses: {
          '200': { description: 'Invitation accepted, session created' },
          '400': { description: 'Invalid or expired invitation token' },
        },
      },
    },
    '/api/users/me': {
      get: {
        tags: ['Profile'],
        summary: 'Get current user profile',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Profile returned' } },
      },
      patch: {
        tags: ['Profile'],
        summary: 'Update current user profile',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Profile updated' } },
      },
    },
    '/api/users/me/password': {
      patch: {
        tags: ['Profile'],
        summary: 'Change current user password',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Password changed and other sessions revoked' } },
      },
    },
    '/api/users/me/avatar': {
      post: {
        tags: ['Profile'],
        summary: 'Upload profile avatar',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Avatar uploaded' } },
      },
    },
    '/api/account/export': {
      post: {
        tags: ['Compliance'],
        summary: 'Create a DSAR export for the current user',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Export payload returned' } },
      },
    },
    '/api/account/delete': {
      post: {
        tags: ['Compliance'],
        summary: 'Request account deletion with soft-delete grace window',
        security: [{ bearerAuth: [] }],
        responses: { '202': { description: 'Deletion requested' } },
      },
    },
    '/api/consent': {
      post: {
        tags: ['Compliance'],
        summary: 'Persist cookie consent choice',
        responses: { '200': { description: 'Consent cookie set' } },
      },
    },
    '/api/admin/users/list': {
      get: {
        tags: ['Admin Users'],
        summary: 'List users with search, filters, sort, and pagination',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Paginated users returned' } },
      },
    },
    '/api/admin/users/invite': {
      post: {
        tags: ['Admin Users'],
        summary: 'Invite a new user by email',
        security: [{ bearerAuth: [] }],
        responses: { '201': { description: 'Invitation created' } },
      },
    },
    '/api/admin/users/{id}': {
      get: {
        tags: ['Admin Users'],
        summary: 'Get user detail',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'User detail returned' } },
      },
      patch: {
        tags: ['Admin Users'],
        summary: 'Update user profile, role, or status',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'User updated' } },
      },
      delete: {
        tags: ['Admin Users'],
        summary: 'Soft-delete a user',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'User soft-deleted' } },
      },
    },
    '/api/admin/users/bulk-status': {
      post: {
        tags: ['Admin Users'],
        summary: 'Bulk update user status',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Bulk result returned' } },
      },
    },
    '/api/admin/users/bulk-delete': {
      post: {
        tags: ['Admin Users'],
        summary: 'Bulk soft-delete users',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Bulk result returned' } },
      },
    },
    '/api/admin/users/import/parse': {
      post: {
        tags: ['Data Import'],
        summary: 'Parse a CSV user import',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Import preview returned' } },
      },
    },
    '/api/admin/users/import/validate': {
      post: {
        tags: ['Data Import'],
        summary: 'Validate mapped CSV rows',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Validation result returned' } },
      },
    },
    '/api/admin/users/import/commit': {
      post: {
        tags: ['Data Import'],
        summary: 'Commit a validated CSV import',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Imported users returned' } },
      },
    },
    '/api/admin/users/export': {
      get: {
        tags: ['Data Export'],
        summary: 'Export users as CSV',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'CSV file returned' } },
      },
    },
    '/api/admin/roles': {
      get: {
        tags: ['Roles'],
        summary: 'List roles, permissions, and role usage counts',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Role data returned' } },
      },
    },
    '/api/admin/audit-log/list': {
      get: {
        tags: ['Audit'],
        summary: 'List audit-log entries',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Audit log entries returned' } },
      },
    },
    '/api/admin/audit-log/export': {
      get: {
        tags: ['Audit'],
        summary: 'Export audit log entries as CSV',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'CSV file returned' } },
      },
    },
    '/api/admin/settings': {
      get: {
        tags: ['Settings'],
        summary: 'List system settings',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Settings returned' } },
      },
    },
    '/api/admin/settings/{key}': {
      patch: {
        tags: ['Settings'],
        summary: 'Update a system setting',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'key', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Setting updated' } },
      },
    },
    '/api/admin/search': {
      get: {
        tags: ['Search'],
        summary: 'Global admin search',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Search results returned' } },
      },
    },
    '/api/dashboard/summary': {
      get: {
        tags: ['Dashboard'],
        summary: 'Get dashboard summary',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Summary returned' } },
      },
    },
    '/api/dashboard/metrics': {
      get: {
        tags: ['Dashboard'],
        summary: 'Get KPI metrics',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Metrics returned' } },
      },
    },
    '/api/analytics/overview': {
      get: {
        tags: ['Analytics'],
        summary: 'Get analytics overview metrics',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Overview returned' } },
      },
    },
    '/api/api-keys': {
      get: {
        tags: ['Integrations'],
        summary: 'List API keys',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'API keys returned' } },
      },
      post: {
        tags: ['Integrations'],
        summary: 'Create an API key',
        security: [{ bearerAuth: [] }],
        responses: { '201': { description: 'API key created and shown once' } },
      },
    },
    '/api/webhooks/user': {
      get: {
        tags: ['Webhooks'],
        summary: 'List user webhooks',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Webhooks returned' } },
      },
      post: {
        tags: ['Webhooks'],
        summary: 'Register a webhook endpoint',
        security: [{ bearerAuth: [] }],
        responses: { '201': { description: 'Webhook created and secret shown once' } },
      },
    },
    '/api/uploads': {
      post: {
        tags: ['Uploads'],
        summary: 'Upload a file',
        security: [{ bearerAuth: [] }],
        responses: { '201': { description: 'Upload metadata returned' } },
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
    schemas: {
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string' },
        },
      },
      EmailRequest: {
        type: 'object',
        required: ['email'],
        properties: {
          email: { type: 'string', format: 'email' },
        },
      },
      TokenPasswordRequest: {
        type: 'object',
        required: ['token', 'password'],
        properties: {
          token: { type: 'string' },
          password: { type: 'string', minLength: 12 },
        },
      },
    },
  },
  tags: [
    { name: 'System', description: 'Health and readiness endpoints' },
    { name: 'Auth', description: 'Invite-only authentication and password recovery' },
    { name: 'Profile', description: 'Current-user profile and account controls' },
    { name: 'Compliance', description: 'UK / EU / US compliance scaffold endpoints' },
    { name: 'Admin Users', description: 'Invite, update, suspend, delete, and inspect users' },
    { name: 'Data Import', description: 'CSV import parse, validate, and commit flow' },
    { name: 'Data Export', description: 'CSV export flow' },
    { name: 'Roles', description: 'Role and permission matrix data' },
    { name: 'Audit', description: 'Audit-log viewer and export' },
    { name: 'Settings', description: 'System settings store' },
    { name: 'Search', description: 'Global admin search' },
    { name: 'Dashboard', description: 'Admin dashboard metrics and activity' },
    { name: 'Analytics', description: 'Traffic and activity analytics' },
    { name: 'Integrations', description: 'API keys and integration status' },
    { name: 'Webhooks', description: 'User-managed outbound webhooks' },
    { name: 'Uploads', description: 'File upload primitive' },
  ],
};
