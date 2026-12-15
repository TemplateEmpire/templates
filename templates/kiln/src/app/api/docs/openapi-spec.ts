// OpenAPI 3.1 specification for the SaaS Starter API.
//
// Extracted from app/api/docs/route.ts so the route handler stays under the
// normal route-handler size limit. This file itself exceeds that threshold
// because it is a single declarative data structure analogous to a Drizzle schema, so
// the file-length limit is intentionally exempted. Splitting by tag would add
// plumbing without changing the produced spec.
//
// Imported and merged with a runtime-resolved `servers` block by the GET handler.

import { SITE_CONFIG } from '@/lib/site-config';
import packageJson from '../../../../package.json';

const analyticsPeriodParameter = {
  name: 'period',
  in: 'query',
  schema: { type: 'string', enum: ['7d', '30d', '90d', 'custom'] },
};
const analyticsStartParameter = {
  name: 'start',
  in: 'query',
  schema: { type: 'string', format: 'date-time' },
};
const analyticsEndParameter = {
  name: 'end',
  in: 'query',
  schema: { type: 'string', format: 'date-time' },
};
const dashboardPeriodParameter = {
  name: 'period',
  in: 'query',
  schema: { type: 'string', enum: ['7d', '30d', '90d'] },
};
const userWebhookEventTypes = [
  'subscription.created',
  'subscription.updated',
  'subscription.cancelled',
  'invoice.paid',
  'api_key.created',
  'api_key.revoked',
] as const;

export const openApiSpec = {
  openapi: '3.1.0',
  info: {
    title: `${SITE_CONFIG.productName} API`,
    version: packageJson.version,
    description: `${SITE_CONFIG.productName} API. Authentication, user management, billing, and platform services.`,
  },
  'x-internalRoutesOmitted': [
    {
      path: '/api/uploads/file/{key}',
      reason:
        'Local-storage implementation detail. Developer integrations should use /api/uploads/{id}/download.',
    },
  ],
  servers: [] as { url: string; description: string }[],
  paths: {
    '/health': {
      get: {
        tags: ['System'],
        summary: 'Health check',
        responses: {
          '200': {
            description: 'Healthy',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { status: { type: 'string' }, timestamp: { type: 'string' } },
                },
              },
            },
          },
        },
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
    '/api/docs': {
      get: {
        tags: ['System'],
        summary: 'OpenAPI documentation',
        parameters: [
          {
            name: 'format',
            in: 'query',
            schema: { type: 'string', enum: ['json', 'html'] },
            description: "Use 'json' for the raw OpenAPI document; omit for HTML.",
          },
        ],
        responses: {
          '200': { description: 'OpenAPI HTML page or JSON document' },
          '400': { $ref: '#/components/responses/BadRequest' },
          '429': { $ref: '#/components/responses/RateLimited' },
        },
      },
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new account',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password', 'name'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 12 },
                  name: { type: 'string', maxLength: 100 },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Account created. Email verification is required when enabled.' },
          '400': { description: 'Validation error' },
          '409': { description: 'Email already registered' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Sign in with email and password',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Tokens returned' },
          '401': { description: 'Invalid credentials' },
          '429': { $ref: '#/components/responses/RateLimited' },
        },
      },
    },
    '/api/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Sign out',
        description:
          'Clears the refresh cookie even when access token is missing/expired. If bearer auth is present, server sessions are revoked as well.',
        responses: {
          '200': { description: 'Logged out' },
          '403': { description: 'Cross-site logout rejected' },
        },
      },
    },
    '/api/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Refresh access token',
        description:
          'Reads the refresh token only from the httpOnly cookie (set during login/register). JSON body refresh tokens are not accepted.',
        responses: {
          '200': {
            description: 'New access token returned, new refresh token set as httpOnly cookie',
          },
          '401': { description: 'Invalid or expired refresh token' },
        },
      },
    },
    '/api/auth/forgot-password': {
      post: {
        tags: ['Auth'],
        summary: 'Request password reset email',
        description: 'Always returns 200 to prevent email enumeration.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email'],
                properties: { email: { type: 'string', format: 'email' } },
              },
            },
          },
        },
        responses: { '200': { description: 'If the email exists, a reset link was sent' } },
      },
    },
    '/api/auth/reset-password': {
      post: {
        tags: ['Auth'],
        summary: 'Reset password with token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['token', 'password'],
                properties: {
                  token: { type: 'string' },
                  password: { type: 'string', minLength: 12 },
                },
              },
            },
          },
        },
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
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email'],
                properties: { email: { type: 'string', format: 'email' } },
              },
            },
          },
        },
        responses: { '200': { description: 'Magic link sent if account exists' } },
      },
    },
    '/api/auth/magic-link/verify': {
      get: {
        tags: ['Auth'],
        summary: 'Redirect browser magic-link clicks to the confirmation page',
        parameters: [{ name: 'token', in: 'query', required: true, schema: { type: 'string' } }],
        responses: {
          '302': { description: 'Redirect to /magic-link/verify without consuming the token' },
          '400': { description: 'Missing token' },
        },
      },
      post: {
        tags: ['Auth'],
        summary: 'Verify magic link token and sign in',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['token'],
                properties: { token: { type: 'string' } },
              },
            },
          },
        },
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
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['token'],
                properties: { token: { type: 'string' } },
              },
            },
          },
        },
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
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email'],
                properties: { email: { type: 'string', format: 'email' } },
              },
            },
          },
        },
        responses: { '200': { description: 'Verification email sent if applicable' } },
      },
    },
    '/api/auth/providers': {
      get: {
        tags: ['Auth'],
        summary: 'List enabled authentication providers',
        responses: { '200': { description: 'Enabled OAuth and email auth provider flags' } },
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
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string', maxLength: 100 },
                  email: { type: 'string', format: 'email', maxLength: 255 },
                  currentPassword: {
                    type: 'string',
                    description: 'Required when changing email for password-backed accounts',
                  },
                  bio: { type: 'string', maxLength: 500 },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'Updated profile' } },
      },
      delete: {
        tags: ['Users'],
        summary: 'Delete account (legacy email-confirmation alias)',
        description:
          'Validates the account email plus fresh account reauthentication, revokes sessions, writes account.deletion_requested, and schedules the same compliance soft-delete/hard-delete flow as POST /api/account/delete.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['confirmEmail'],
                properties: {
                  confirmEmail: {
                    type: 'string',
                    format: 'email',
                    description: 'Must match account email',
                  },
                  password: {
                    type: 'string',
                    description: 'Required for accounts with a password',
                  },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'Account scheduled for soft deletion' } },
      },
    },
    '/api/account/delete': {
      post: {
        tags: ['Users'],
        summary: 'Request account deletion',
        description:
          'Erasure endpoint. Requires fresh account reauthentication, revokes sessions, writes account.deletion_requested, and schedules soft deletion followed by hard deletion after the configured grace window. PII is removed during hard-delete cleanup unless your fork customises immediate anonymisation.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['confirm'],
                properties: {
                  confirm: { type: 'string', enum: ['DELETE'] },
                  password: {
                    type: 'string',
                    description: 'Required for accounts with a password',
                  },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'Account scheduled for soft deletion' } },
      },
    },
    '/api/account/export': {
      post: {
        tags: ['Compliance'],
        summary: 'Export current user data',
        description: 'Returns a machine-readable DSAR export for the authenticated account.',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'DSAR export JSON' },
          '401': { description: 'Authentication required' },
          '429': { description: 'Export rate limit exceeded' },
        },
      },
    },
    '/api/users/me/password': {
      patch: {
        tags: ['Users'],
        summary: 'Set or change password',
        description:
          'Password accounts must include currentPassword. OAuth/passwordless accounts omit currentPassword to set their first password.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['newPassword'],
                properties: {
                  currentPassword: {
                    type: 'string',
                    description: 'Required when the account already has a password',
                  },
                  newPassword: { type: 'string', minLength: 12 },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Password set or changed; other sessions revoked' },
          '400': { description: 'Current password missing for password accounts' },
          '401': { description: 'Current password incorrect' },
          '403': { description: 'Fresh sign-in required before first password setup' },
          '404': { description: 'User not found' },
          '429': { description: 'Password change rate limit exceeded' },
        },
      },
    },
    '/api/users/me/avatar': {
      post: {
        tags: ['Users'],
        summary: 'Upload avatar image',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: { avatar: { type: 'string', format: 'binary' } },
              },
            },
          },
        },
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
        parameters: [
          {
            name: 'provider',
            in: 'path',
            required: true,
            schema: { type: 'string', enum: ['google', 'github'] },
          },
        ],
        responses: {
          '200': { description: 'Provider disconnected' },
          '400': { description: 'Invalid provider or cannot unlink last authentication method' },
          '404': { description: 'Connected provider not found' },
        },
      },
    },
    // -- Billing ------------------------------------------------
    '/api/billing/plans': {
      get: {
        tags: ['Billing'],
        summary: 'List available subscription plans',
        responses: { '200': { description: 'Plans list' } },
      },
    },
    '/api/billing/subscription': {
      get: {
        tags: ['Billing'],
        summary: 'Get current subscription',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Current subscription' } },
      },
    },
    '/api/billing/checkout': {
      post: {
        tags: ['Billing'],
        summary: 'Create Stripe Checkout session',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['planId', 'interval'],
                properties: {
                  planId: { type: 'string', format: 'uuid' },
                  interval: { type: 'string', enum: ['monthly', 'annual'] },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'Checkout URL returned' } },
      },
    },
    '/api/billing/portal': {
      post: {
        tags: ['Billing'],
        summary: 'Create Stripe Customer Portal session',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Portal URL returned' } },
      },
    },
    '/api/billing/invoices': {
      get: {
        tags: ['Billing'],
        summary: 'List billing invoices',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
        ],
        responses: { '200': { description: 'Invoice list with pagination' } },
      },
    },
    '/api/billing/payment-method': {
      get: {
        tags: ['Billing'],
        summary: 'Get current payment method',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Payment method details' } },
      },
    },
    '/api/billing/usage': {
      get: {
        tags: ['Billing'],
        summary: 'Get current usage against plan limits',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Usage metrics' } },
      },
    },
    // -- Dashboard ------------------------------------------------
    '/api/dashboard/summary': {
      get: {
        tags: ['Dashboard'],
        summary: 'Get dashboard summary',
        security: [{ bearerAuth: [] }],
        parameters: [dashboardPeriodParameter],
        responses: { '200': { description: 'Dashboard summary data' } },
      },
    },
    '/api/dashboard/metrics': {
      get: {
        tags: ['Dashboard'],
        summary: 'Get KPI summary metrics',
        security: [{ bearerAuth: [] }],
        parameters: [dashboardPeriodParameter],
        responses: {
          '200': { description: 'Metrics array' },
          '403': { description: 'Admin role required' },
        },
      },
    },
    '/api/dashboard/chart': {
      get: {
        tags: ['Dashboard'],
        summary: 'Get chart data for revenue/primary metric',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'period', in: 'query', schema: { type: 'string', enum: ['7d', '30d', '90d'] } },
        ],
        responses: {
          '200': { description: 'Chart labels and datasets' },
          '403': { description: 'Admin role required' },
        },
      },
    },
    '/api/dashboard/activity': {
      get: {
        tags: ['Dashboard'],
        summary: 'Get recent activity feed',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
          { name: 'cursor', in: 'query', schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: 'Activity items with cursor pagination' },
          '403': { description: 'Admin role required' },
        },
      },
    },
    // -- Analytics ------------------------------------------------
    '/api/analytics/track': {
      post: {
        tags: ['Analytics'],
        summary: 'Record a consented analytics event',
        description:
          'Public endpoint used by the built-in page-view tracker. Events are stored only when analytics consent is present; otherwise the endpoint returns 202 without writing a row.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['pagePath', 'sessionId'],
                properties: {
                  eventType: { type: 'string', default: 'page_view', maxLength: 30 },
                  pagePath: { type: 'string', maxLength: 500 },
                  referrer: { type: 'string', maxLength: 2048 },
                  source: { type: 'string', maxLength: 30 },
                  sessionId: { type: 'string', minLength: 8, maxLength: 100 },
                  durationMs: { type: 'integer', minimum: 0, maximum: 86400000 },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Event recorded' },
          '202': { description: 'Analytics consent denied; event not recorded' },
          '400': { description: 'Validation error' },
        },
      },
    },
    '/api/analytics/overview': {
      get: {
        tags: ['Analytics'],
        summary: 'Get traffic overview metrics',
        security: [{ bearerAuth: [] }],
        parameters: [analyticsPeriodParameter, analyticsStartParameter, analyticsEndParameter],
        responses: { '200': { description: 'Traffic overview' } },
      },
    },
    '/api/analytics/pages': {
      get: {
        tags: ['Analytics'],
        summary: 'Get top pages table data',
        security: [{ bearerAuth: [] }],
        parameters: [
          analyticsPeriodParameter,
          analyticsStartParameter,
          analyticsEndParameter,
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
        parameters: [analyticsPeriodParameter, analyticsStartParameter, analyticsEndParameter],
        responses: { '200': { description: 'Traffic sources' } },
      },
    },
    '/api/analytics/export': {
      get: {
        tags: ['Analytics'],
        summary: 'Export analytics data as CSV',
        security: [{ bearerAuth: [] }],
        parameters: [
          analyticsPeriodParameter,
          analyticsStartParameter,
          analyticsEndParameter,
          { name: 'format', in: 'query', schema: { type: 'string', enum: ['csv'] } },
        ],
        responses: { '200': { description: 'CSV file download' } },
      },
    },
    // -- Notifications ------------------------------------------------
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
    // -- Settings ------------------------------------------------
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
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['preferences'],
                properties: {
                  preferences: {
                    type: 'array',
                    minItems: 1,
                    maxItems: 20,
                    items: {
                      type: 'object',
                      required: ['type', 'emailEnabled', 'inAppEnabled'],
                      properties: {
                        type: { type: 'string', minLength: 1, maxLength: 50 },
                        emailEnabled: { type: 'boolean' },
                        inAppEnabled: { type: 'boolean' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'Updated preferences' } },
      },
    },
    // -- Compliance / Security ------------------------------------------------
    '/api/consent': {
      post: {
        tags: ['Compliance'],
        summary: 'Store cookie-consent preferences',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['analytics', 'marketing', 'source'],
                properties: {
                  analytics: { type: 'boolean' },
                  marketing: { type: 'boolean' },
                  source: { type: 'string', enum: ['banner', 'gpc', 'settings'] },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'Consent preferences saved' } },
      },
      delete: {
        tags: ['Compliance'],
        summary: 'Reset cookie-consent preferences',
        responses: { '200': { description: 'Consent cookie cleared' } },
      },
    },
    '/api/csp-report': {
      post: {
        tags: ['Security'],
        summary: 'Receive browser CSP violation reports',
        responses: {
          '204': { description: 'Report accepted' },
          '413': { description: 'Report body too large' },
        },
      },
    },
    '/api/events/demo': {
      get: {
        tags: ['System'],
        summary: 'Server-sent events demo stream',
        description:
          'Requires the browser refresh-token cookie when SITE_CONFIG.events.requireAuth is true (the default). Public mode is available only if the developer deliberately disables that setting.',
        security: [{ cookieAuth: [] }],
        responses: { '200': { description: 'Demo event stream' } },
      },
    },
    // -- API Keys ------------------------------------------------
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
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name'],
                properties: { name: { type: 'string', maxLength: 100 } },
              },
            },
          },
        },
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
    // -- Webhooks (User) ------------------------------------------------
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
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['url', 'events'],
                properties: {
                  url: { type: 'string', format: 'uri', maxLength: 2048 },
                  events: {
                    type: 'array',
                    minItems: 1,
                    maxItems: 6,
                    uniqueItems: true,
                    items: { type: 'string', enum: userWebhookEventTypes },
                  },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Webhook created (secret shown once)' },
          '402': { description: 'Plan limit reached' },
        },
      },
    },
    '/api/webhooks/user/{id}': {
      patch: {
        tags: ['Webhooks'],
        summary: 'Update webhook configuration',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  url: { type: 'string', format: 'uri', maxLength: 2048 },
                  events: {
                    type: 'array',
                    minItems: 1,
                    maxItems: 6,
                    uniqueItems: true,
                    items: { type: 'string', enum: userWebhookEventTypes },
                  },
                  active: { type: 'boolean' },
                },
              },
            },
          },
        },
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
    // -- Webhooks (Stripe Inbound) ------------------------------------------------
    '/api/webhooks/stripe': {
      post: {
        tags: ['Webhooks'],
        summary: 'Stripe webhook endpoint (inbound)',
        description:
          'Receives events from Stripe. Authenticated via Stripe signature verification, not JWT.',
        responses: {
          '200': { description: 'Event processed' },
          '400': { $ref: '#/components/responses/BadRequest' },
          '411': { description: 'Content-Length required' },
          '413': { $ref: '#/components/responses/PayloadTooLarge' },
          '500': { $ref: '#/components/responses/ServerError' },
          '503': { description: 'Stripe webhook secret is not configured' },
        },
      },
    },
    // -- Activity ------------------------------------------------
    '/api/activities': {
      post: {
        tags: ['Activity'],
        summary: 'Create an activity entry',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['entityType', 'entityId', 'type'],
                properties: {
                  entityType: { type: 'string', minLength: 1, maxLength: 64 },
                  entityId: { type: 'string', minLength: 1, maxLength: 255 },
                  type: { type: 'string', minLength: 1, maxLength: 64 },
                  title: { type: 'string', maxLength: 500 },
                  payload: { type: 'object', additionalProperties: true },
                },
              },
            },
          },
        },
        responses: { '201': { description: 'Activity created' } },
      },
    },
    '/api/activities/me': {
      get: {
        tags: ['Activity'],
        summary: 'List current user activity',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 200 } },
          { name: 'before', in: 'query', schema: { type: 'string', format: 'date-time' } },
        ],
        responses: { '200': { description: 'Activity page for the current user' } },
      },
    },
    '/api/activities/{entityType}/{entityId}': {
      get: {
        tags: ['Activity'],
        summary: 'List activity for an owned entity',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'entityType', in: 'path', required: true, schema: { type: 'string' } },
          { name: 'entityId', in: 'path', required: true, schema: { type: 'string' } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 200 } },
          { name: 'before', in: 'query', schema: { type: 'string', format: 'date-time' } },
        ],
        responses: { '200': { description: 'Activity page for the entity' } },
      },
    },
    '/api/activities/{entityType}/{entityId}/stream': {
      get: {
        tags: ['Activity'],
        summary: 'Stream activity for an owned entity',
        description:
          'Server-sent events stream. Browser clients normally authenticate with the refresh-token cookie; API clients may use a bearer token.',
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        parameters: [
          { name: 'entityType', in: 'path', required: true, schema: { type: 'string' } },
          { name: 'entityId', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: { '200': { description: 'Server-sent activity stream' } },
      },
    },
    // -- Uploads ------------------------------------------------
    '/api/uploads': {
      post: {
        tags: ['Uploads'],
        summary: 'Upload a file',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['file'],
                properties: { file: { type: 'string', format: 'binary' } },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Upload metadata and download URL' },
          '413': { description: 'File too large' },
        },
      },
    },
    '/api/uploads/{id}': {
      get: {
        tags: ['Uploads'],
        summary: 'Get upload metadata',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '200': { description: 'Upload metadata' },
          '404': { description: 'Upload not found' },
        },
      },
      delete: {
        tags: ['Uploads'],
        summary: 'Delete an upload',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '200': { description: 'Upload deleted' },
          '404': { description: 'Upload not found' },
        },
      },
    },
    '/api/uploads/{id}/download': {
      get: {
        tags: ['Uploads'],
        summary: 'Download an owned upload by id',
        description:
          'Stable client-facing download route. Storage-provider keys may contain slashes and are intentionally not part of this public contract.',
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '200': { description: 'File bytes' },
          '302': {
            description: 'Redirect to storage-provider signed URL',
            headers: { Location: { schema: { type: 'string', format: 'uri' } } },
          },
          '404': { description: 'Upload not found' },
        },
      },
    },
    // -- Integrations ------------------------------------------------
    '/api/integrations/status': {
      get: {
        tags: ['Integrations'],
        summary: 'Get integration status for all configured services',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Integration statuses' } },
      },
    },
    // -- Audit Logs ------------------------------------------------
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
    schemas: {
      ErrorEnvelope: {
        type: 'object',
        required: ['error'],
        properties: {
          error: {
            type: 'object',
            required: ['code', 'message'],
            properties: {
              code: { type: 'string' },
              message: { type: 'string' },
              details: {
                type: 'array',
                items: {
                  type: 'object',
                  required: ['field', 'message'],
                  properties: {
                    field: { type: 'string' },
                    message: { type: 'string' },
                  },
                },
              },
              correlationId: { type: 'string' },
            },
          },
        },
      },
    },
    responses: {
      BadRequest: {
        description: 'Invalid request',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorEnvelope' } } },
      },
      Unauthorized: {
        description: 'Authentication required',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorEnvelope' } } },
      },
      Forbidden: {
        description: 'Permission denied',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorEnvelope' } } },
      },
      NotFound: {
        description: 'Resource not found',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorEnvelope' } } },
      },
      PayloadTooLarge: {
        description: 'Payload too large',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorEnvelope' } } },
      },
      RateLimited: {
        description: 'Too many requests',
        headers: {
          'Retry-After': {
            description: 'Seconds until the request can be retried',
            schema: { type: 'integer', minimum: 1 },
          },
          'X-RateLimit-Limit': {
            description: 'Configured request limit for the current window',
            schema: { type: 'integer', minimum: 1 },
          },
          'X-RateLimit-Remaining': {
            description: 'Remaining requests in the current window',
            schema: { type: 'integer', minimum: 0 },
          },
          'X-RateLimit-Reset': {
            description: 'Unix timestamp when the current window resets',
            schema: { type: 'integer', minimum: 0 },
          },
        },
        content: {
          'application/json': {
            schema: {
              allOf: [
                { $ref: '#/components/schemas/ErrorEnvelope' },
                {
                  type: 'object',
                  properties: {
                    error: {
                      type: 'object',
                      properties: {
                        retryAfter: { type: 'integer', minimum: 1 },
                      },
                    },
                  },
                },
              ],
            },
          },
        },
      },
      ServerError: {
        description: 'Unexpected server error',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorEnvelope' } } },
      },
    },
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
      cookieAuth: {
        type: 'apiKey',
        in: 'cookie',
        name: 'refreshToken',
      },
    },
  },
  tags: [
    { name: 'System', description: 'Health and readiness endpoints' },
    {
      name: 'Auth',
      description: 'Authentication flows (register, login, password reset, magic link)',
    },
    { name: 'OAuth', description: 'Social login (Google, GitHub)' },
    { name: 'Users', description: 'User profile and account management' },
    { name: 'Billing', description: 'Subscription plans, checkout, invoices, and usage' },
    { name: 'Dashboard', description: 'Dashboard metrics, charts, and activity feed' },
    { name: 'Analytics', description: 'Traffic analytics and data export' },
    { name: 'Notifications', description: 'User notification management' },
    { name: 'Settings', description: 'User settings and preferences' },
    { name: 'Compliance', description: 'Privacy exports and consent management' },
    { name: 'Security', description: 'Browser security telemetry' },
    { name: 'Integrations', description: 'API keys, user webhooks, and integration status' },
    { name: 'Webhooks', description: 'User webhook event delivery and Stripe inbound' },
    { name: 'Activity', description: 'Activity timeline creation, listing, and streaming' },
    { name: 'Uploads', description: 'File upload metadata and download endpoints' },
    { name: 'Audit', description: 'Audit log entries' },
  ],
};

const subscriptionBillingPaths = [
  '/api/billing/plans',
  '/api/billing/subscription',
  '/api/billing/portal',
  '/api/billing/invoices',
  '/api/billing/payment-method',
  '/api/billing/usage',
];

const subscriptionCommerce =
  SITE_CONFIG.commerce.enabled && SITE_CONFIG.commerce.mode === 'subscription';

if (!subscriptionCommerce) {
  for (const path of subscriptionBillingPaths) {
    delete (openApiSpec.paths as Record<string, unknown>)[path];
  }
}

if (!subscriptionCommerce) {
  delete (openApiSpec.paths as Record<string, unknown>)['/api/billing/checkout'];
}

if (!SITE_CONFIG.commerce.enabled) {
  delete (openApiSpec.paths as Record<string, unknown>)['/api/webhooks/stripe'];
}

if (!subscriptionCommerce) {
  openApiSpec.info.description = openApiSpec.info.description
    .replace(', billing,', ',')
    .replace('billing, ', '');
}

openApiSpec.tags = openApiSpec.tags
  .filter((tag) => subscriptionCommerce || tag.name !== 'Billing')
  .map((tag) => {
    if (tag.name === 'Webhooks' && !SITE_CONFIG.commerce.enabled) {
      return { ...tag, description: 'User webhook management' };
    }
    return tag;
  });

type OpenApiOperation = {
  security?: unknown;
  responses?: Record<string, unknown>;
};

const HTTP_METHODS = ['get', 'post', 'put', 'patch', 'delete'] as const;

function isOperation(value: unknown): value is OpenApiOperation {
  return Boolean(value && typeof value === 'object' && 'responses' in value);
}

function addResponse(operation: OpenApiOperation, status: string, response: unknown) {
  operation.responses ??= {};
  operation.responses[status] ??= response;
}

function addSecuredOperationDefaults() {
  const paths = openApiSpec.paths as Record<string, Record<string, unknown>>;

  for (const pathItem of Object.values(paths)) {
    for (const method of HTTP_METHODS) {
      const operation = pathItem[method];
      if (!isOperation(operation) || !operation.security) continue;
      addResponse(operation, '401', { $ref: '#/components/responses/Unauthorized' });
      addResponse(operation, '429', { $ref: '#/components/responses/RateLimited' });
    }
  }

  const publicRateLimitedOperations = [
    paths['/api/docs']?.get,
    paths['/api/auth/register']?.post,
    paths['/api/auth/login']?.post,
    paths['/api/auth/forgot-password']?.post,
    paths['/api/auth/reset-password']?.post,
    paths['/api/auth/magic-link/request']?.post,
    paths['/api/auth/magic-link/verify']?.get,
    paths['/api/auth/magic-link/verify']?.post,
    paths['/api/auth/resend-verification']?.post,
    paths['/api/auth/oauth/google']?.get,
    paths['/api/auth/oauth/google/callback']?.get,
    paths['/api/auth/oauth/github']?.get,
    paths['/api/auth/oauth/github/callback']?.get,
    paths['/api/analytics/track']?.post,
    paths['/api/consent']?.post,
    paths['/api/consent']?.delete,
    paths['/api/csp-report']?.post,
  ];

  for (const operation of publicRateLimitedOperations) {
    if (isOperation(operation)) {
      addResponse(operation, '429', { $ref: '#/components/responses/RateLimited' });
    }
  }

  const activities = paths['/api/activities']?.post;
  if (isOperation(activities)) {
    addResponse(activities, '403', { $ref: '#/components/responses/Forbidden' });
  }

  const uploadDownload = paths['/api/uploads/{id}/download']?.get;
  if (isOperation(uploadDownload)) {
    addResponse(uploadDownload, '403', { $ref: '#/components/responses/Forbidden' });
    addResponse(uploadDownload, '302', {
      description: 'Redirect to storage-provider signed URL',
      headers: { Location: { schema: { type: 'string', format: 'uri' } } },
    });
  }
}

addSecuredOperationDefaults();
