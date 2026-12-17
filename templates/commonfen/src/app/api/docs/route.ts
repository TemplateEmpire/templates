import { NextResponse } from 'next/server';
import pkg from '../../../../package.json' with { type: 'json' };

function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

const openApiSpec = {
  openapi: '3.1.0',
  info: {
    title: 'Commonfen API',
    // Read from package.json so the OpenAPI version always matches the
    // shipped artefact — release-please bumps package.json on every release.
    version: pkg.version,
    description:
      'Social / Community Commonfen API. Authentication, user management, and social features (posts, feeds, follows, comments, moderation).',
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
        summary: 'Verify magic link token and sign in',
        parameters: [
          { name: 'token', in: 'query', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: 'Tokens returned' },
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
        summary: 'Update profile (name, bio)',
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', properties: { name: { type: 'string', maxLength: 100 }, bio: { type: 'string', maxLength: 500 } } } } } },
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
    // ── Social (Social / Community family) ─────────────────────────────
    '/api/users/suggested': {
      get: {
        tags: ['Social'],
        summary: 'Suggested users to follow (friends-of-friends)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 50, default: 10 } },
        ],
        responses: {
          '200': { description: 'Users ranked by mutualFollowerCount desc, then name asc. Excludes the viewer, already-followed users, soft-deleted users, and private profiles.' },
        },
      },
    },
    '/api/users/search': {
      get: {
        tags: ['Social'],
        summary: 'Search users by name',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'q', in: 'query', required: true, schema: { type: 'string', minLength: 1, maxLength: 100 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 50 } },
          { name: 'cursor', in: 'query', schema: { type: 'string', description: 'Keyset cursor in <name>|<id> form from a prior nextCursor' } },
        ],
        responses: {
          '200': { description: 'Users ordered by (name, id); private profiles appear only when the viewer follows them; the viewer is excluded from their own results' },
          '400': { description: 'Invalid query length' },
        },
      },
    },
    '/api/users/{id}/profile': {
      get: {
        tags: ['Social'],
        summary: 'Public profile view (follower-aware)',
        description:
          'Public profile with follower/following counts. Anonymous viewers can see public profiles. Private profiles return 404 (not 403) to unauthorised viewers to prevent user-existence enumeration.',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          '200': { description: 'Public profile with follower/following counts and isFollowedByViewer' },
          '404': { description: 'User not found, or private profile not visible to this viewer' },
        },
      },
    },
    '/api/users/{id}/follow': {
      post: {
        tags: ['Social'],
        summary: 'Follow a user (idempotent)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          '200': { description: 'Followed' },
          '404': { description: 'Target user not found' },
          '422': { description: 'Cannot follow yourself' },
        },
      },
      delete: {
        tags: ['Social'],
        summary: 'Unfollow a user (idempotent)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Unfollowed (reports whether a row was removed)' } },
      },
    },
    '/api/users/{id}/followers': {
      get: {
        tags: ['Social'],
        summary: 'List followers of a user',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 50 } },
          { name: 'cursor', in: 'query', schema: { type: 'string', description: "Opaque keyset cursor returned by a prior page's `nextCursor`. Composite `<isoTimestamp>|<id>` shape; clients should round-trip it unchanged." } },
        ],
        responses: {
          '200': { description: 'Followers list with nextCursor' },
          '404': { description: 'Private profile not visible' },
        },
      },
    },
    '/api/users/{id}/following': {
      get: {
        tags: ['Social'],
        summary: 'List users this user follows',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 50 } },
          { name: 'cursor', in: 'query', schema: { type: 'string', description: "Opaque keyset cursor returned by a prior page's `nextCursor`. Composite `<isoTimestamp>|<id>` shape; clients should round-trip it unchanged." } },
        ],
        responses: {
          '200': { description: 'Following list with nextCursor' },
          '404': { description: 'Private profile not visible' },
        },
      },
    },
    '/api/users/{id}/posts': {
      get: {
        tags: ['Social'],
        summary: 'Post history for a user (visibility-aware)',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 50 } },
          { name: 'cursor', in: 'query', schema: { type: 'string', description: "Opaque keyset cursor returned by a prior page's `nextCursor`. Composite `<isoTimestamp>|<id>` shape; clients should round-trip it unchanged." } },
        ],
        responses: {
          '200': { description: 'Post page with nextCursor. Excludes followers-only posts for non-followers' },
          '404': { description: 'Private author not visible to this viewer' },
        },
      },
    },
    '/api/posts': {
      post: {
        tags: ['Social'],
        summary: 'Create a post (text, optional image URL, optional link preview)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['content'],
                properties: {
                  content: { type: 'string', minLength: 1, maxLength: 5000 },
                  visibility: { type: 'string', enum: ['public', 'followers'] },
                  imageUrl: {
                    type: 'string',
                    maxLength: 2048,
                    description: "Either an absolute http(s) URL or the visibility-aware `/api/posts/media/<uuid>/download` URL returned by POST /api/upload. Other schemes (javascript:, data:, file:) and public static /uploads URLs are rejected.",
                    pattern: '^(https?://.+|/api/posts/media/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/download)$',
                  },
                },
              },
            },
          },
        },
        responses: { '201': { description: 'Post created; link preview hydrated asynchronously' } },
      },
    },
    '/api/upload': {
      post: {
        tags: ['Social'],
        summary: 'Upload an image for use in a post',
        description: 'Compatibility wrapper around the base upload service. Validates image magic bytes, enforces the 5 MB post-image cap, stores via SITE_CONFIG.uploads.provider (local or S3-compatible), and returns a visibility-aware /api/posts/media/<uuid>/download URL to embed in a subsequent POST /api/posts.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['file'],
                properties: {
                  file: { type: 'string', format: 'binary', description: 'Image file (JPEG, PNG, WebP, GIF; capped by SITE_CONFIG.uploads.maxSizeBytes)' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Upload result with url (/api/posts/media/<uuid>/download), mimeType, and sizeBytes' },
          '400': { description: 'File missing, wrong type, or exceeds size limit' },
          '401': { description: 'Not authenticated' },
        },
      },
    },
    '/api/posts/media/{id}/download': {
      get: {
        tags: ['Social'],
        summary: 'Download post media after post visibility authorization',
        description: 'Streams or redirects to uploaded post media only when a live post references the upload and the requester can view that post. Followers-only and private-profile media return 404 to unauthorized viewers.',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          '200': { description: 'Media bytes for local storage, or a short-lived redirect for S3-compatible storage' },
          '404': { description: 'Upload not found, not attached to a live post, or post not visible to this viewer' },
        },
      },
    },
    '/api/posts/{id}': {
      get: {
        tags: ['Social'],
        summary: 'Read a post (visibility-aware)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          '200': { description: 'Post with likeCount and isLikedByViewer' },
          '404': { description: 'Post not found or not visible' },
        },
      },
      patch: {
        tags: ['Social'],
        summary: 'Edit a post (author only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  content: { type: 'string', minLength: 1, maxLength: 5000 },
                  visibility: { type: 'string', enum: ['public', 'followers'] },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Post updated' },
          '403': { description: 'Not the author' },
          '404': { description: 'Post not found or soft-deleted' },
        },
      },
      delete: {
        tags: ['Social'],
        summary: 'Soft-delete a post (author only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          '204': { description: 'Deleted' },
          '403': { description: 'Not the author' },
        },
      },
    },
    '/api/posts/{id}/bookmark': {
      post: {
        tags: ['Social'],
        summary: 'Bookmark a post (idempotent)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          '200': { description: 'Bookmarked' },
          '404': { description: 'Post not found or not visible' },
        },
      },
      delete: {
        tags: ['Social'],
        summary: 'Remove a bookmark (idempotent)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Reports whether a row was removed' } },
      },
    },
    '/api/me/bookmarks': {
      get: {
        tags: ['Social'],
        summary: 'List the viewer’s bookmarked posts',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 50 } },
          { name: 'cursor', in: 'query', schema: { type: 'string', description: "Opaque keyset cursor returned by a prior page's `nextCursor`. Composite `<isoTimestamp>|<id>` shape; clients should round-trip it unchanged." } },
        ],
        responses: { '200': { description: 'Bookmarked posts newest-bookmarked first; filters out posts that have since become invisible to the viewer' } },
      },
    },
    '/api/feed/home': {
      get: {
        tags: ['Social'],
        summary: 'Home feed: posts by the viewer and users they follow',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 50 } },
          { name: 'cursor', in: 'query', schema: { type: 'string', description: "Opaque keyset cursor returned by a prior page's `nextCursor`. Composite `<isoTimestamp>|<id>` shape; clients should round-trip it unchanged." } },
        ],
        responses: { '200': { description: 'Post page newest-first, cursor-paginated' } },
      },
    },
    '/api/feed/explore': {
      get: {
        tags: ['Social'],
        summary: 'Explore feed: public posts by public authors',
        parameters: [
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 50 } },
          { name: 'cursor', in: 'query', schema: { type: 'string', description: "Opaque keyset cursor returned by a prior page's `nextCursor`. Composite `<isoTimestamp>|<id>` shape; clients should round-trip it unchanged." } },
        ],
        responses: { '200': { description: 'Post page newest-first, cursor-paginated' } },
      },
    },
    '/api/hashtags/{tag}': {
      get: {
        tags: ['Social'],
        summary: 'List posts tagged with a given hashtag',
        description: 'Tag is case-insensitive and normalized to lowercase. Same visibility matrix as Explore + follower carve-out when signed in. Optional auth.',
        parameters: [
          { name: 'tag', in: 'path', required: true, schema: { type: 'string', pattern: '^[A-Za-z0-9_][\\w-]{0,63}$' } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 50 } },
          { name: 'cursor', in: 'query', schema: { type: 'string', description: "Opaque keyset cursor returned by a prior page's `nextCursor`. Composite `<isoTimestamp>|<id>` shape; clients should round-trip it unchanged." } },
        ],
        responses: { '200': { description: 'Posts newest-first, cursor-paginated' } },
      },
    },
    '/api/posts/{id}/like': {
      post: {
        tags: ['Social'],
        summary: 'Like a post (idempotent)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          '200': { description: 'Liked' },
          '404': { description: 'Post not found or not visible' },
        },
      },
      delete: {
        tags: ['Social'],
        summary: 'Unlike a post (idempotent)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Reports whether a row was removed' } },
      },
    },
    '/api/posts/{id}/repost': {
      post: {
        tags: ['Social'],
        summary: 'Repost (share) a post to the viewer\'s profile',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          '201': { description: 'Repost created' },
          '404': { description: 'Post not found or not visible' },
          '409': { description: 'Already reposted' },
        },
      },
      delete: {
        tags: ['Social'],
        summary: 'Remove a repost (idempotent)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Repost removed' } },
      },
    },
    '/api/users/{id}/reposts': {
      get: {
        tags: ['Social'],
        summary: 'Posts that the user has reposted, newest-reposted first',
        description: 'Optional auth. Anonymous and unauthenticated viewers see only public posts from public authors.',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 50 } },
          { name: 'cursor', in: 'query', schema: { type: 'string', description: "Opaque keyset cursor returned by a prior page's `nextCursor`. Composite `<isoTimestamp>|<id>` shape; clients should round-trip it unchanged." } },
        ],
        responses: { '200': { description: 'Post page, cursor-paginated' } },
      },
    },
    '/api/posts/{id}/comments': {
      get: {
        tags: ['Social'],
        summary: 'List comments on a post (threaded via parentId)',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100 } },
          { name: 'cursor', in: 'query', schema: { type: 'string', description: "Opaque keyset cursor returned by a prior page's `nextCursor`. Composite `<isoTimestamp>|<id>` shape; clients should round-trip it unchanged." } },
        ],
        responses: {
          '200': { description: 'Comment page, oldest-first. Soft-deleted comments appear with deleted=true and content=null' },
          '404': { description: 'Post not visible' },
        },
      },
      post: {
        tags: ['Social'],
        summary: 'Create a comment or reply',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['content'],
                properties: {
                  content: { type: 'string', minLength: 1, maxLength: 2000 },
                  parentId: { type: 'string', description: 'Parent comment id (must be on the same post)' },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Comment created' },
          '404': { description: 'Post not visible' },
          '422': { description: 'Parent comment not on this post' },
        },
      },
    },
    '/api/comments/{id}': {
      patch: {
        tags: ['Social'],
        summary: 'Edit a comment (author only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['content'],
                properties: { content: { type: 'string', minLength: 1, maxLength: 2000 } },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Comment updated' },
          '403': { description: 'Not the author' },
        },
      },
      delete: {
        tags: ['Social'],
        summary: 'Soft-delete a comment (author only); replies remain visible',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          '204': { description: 'Deleted' },
          '403': { description: 'Not the author' },
        },
      },
    },
    // ── Moderation ───────────────────────────────────────
    '/api/posts/{id}/report': {
      post: {
        tags: ['Moderation'],
        summary: 'Report a post for moderation',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['reason'], properties: { reason: { type: 'string', minLength: 1, maxLength: 500 } } } } } },
        responses: { '201': { description: 'Report filed' }, '404': { description: 'Post not found or not visible' } },
      },
    },
    '/api/comments/{id}/report': {
      post: {
        tags: ['Moderation'],
        summary: 'Report a comment for moderation',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['reason'], properties: { reason: { type: 'string', minLength: 1, maxLength: 500 } } } } } },
        responses: { '201': { description: 'Report filed' }, '404': { description: 'Comment not found' } },
      },
    },
    '/api/users/{id}/block': {
      post: {
        tags: ['Moderation'],
        summary: 'Block a user (idempotent). Removes follow relations in both directions.',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'User blocked' }, '403': { description: 'Cannot block yourself' } },
      },
      delete: {
        tags: ['Moderation'],
        summary: 'Unblock a user (idempotent)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'User unblocked' } },
      },
    },
    '/api/me/blocks': {
      get: {
        tags: ['Moderation'],
        summary: 'List users the viewer has blocked, newest first',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 50 } },
          { name: 'cursor', in: 'query', schema: { type: 'string', description: "Opaque keyset cursor returned by a prior page's `nextCursor`. Composite `<isoTimestamp>|<id>` shape; clients should round-trip it unchanged." } },
        ],
        responses: { '200': { description: 'Blocked user list, cursor-paginated' } },
      },
    },
    '/api/admin/reports': {
      get: {
        tags: ['Admin'],
        summary: 'List content reports (admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['pending', 'reviewed', 'dismissed'] } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100 } },
          { name: 'cursor', in: 'query', schema: { type: 'string', description: "Opaque keyset cursor returned by a prior page's `nextCursor`. Composite `<isoTimestamp>|<id>` shape; clients should round-trip it unchanged." } },
        ],
        responses: { '200': { description: 'Report list' }, '403': { description: 'Admin only' } },
      },
    },
    '/api/admin/reports/{id}': {
      patch: {
        tags: ['Admin'],
        summary: 'Update a report: reviewed, dismissed, or removed (takes the content down). Admin only',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['status'], properties: { status: { type: 'string', enum: ['reviewed', 'dismissed', 'removed'] } } } } } },
        responses: { '200': { description: 'Status updated' }, '403': { description: 'Admin only' }, '404': { description: 'Report not found' } },
      },
    },
    // ── Dashboard ────────────────────────────────────────
    '/api/dashboard/summary': {
      get: {
        tags: ['Dashboard'],
        summary: 'Get dashboard summary',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Dashboard summary data' } },
      },
    },
    '/api/dashboard/metrics': {
      get: {
        tags: ['Dashboard'],
        summary: 'Get KPI summary metrics',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Metrics array' } },
      },
    },
    '/api/dashboard/chart': {
      get: {
        tags: ['Dashboard'],
        summary: 'Get chart data for the primary social metric (posts/engagement) over the selected period',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'period', in: 'query', schema: { type: 'string', enum: ['7d', '30d', '90d'] } }],
        responses: { '200': { description: 'Chart labels and datasets' } },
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
        responses: { '200': { description: 'Activity items with cursor pagination' } },
      },
    },
    // ── Analytics ────────────────────────────────────────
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
    // ── Notifications ────────────────────────────────────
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
    // ── Settings ─────────────────────────────────────────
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
    // ── API Keys ─────────────────────────────────────────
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
          '402': { description: 'API key cap reached (Social / Community enforces a flat per-user cap)' },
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
    // ── Webhooks (User) ──────────────────────────────────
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
    // ── Integrations ─────────────────────────────────────
    '/api/integrations/status': {
      get: {
        tags: ['Integrations'],
        summary: 'Get integration status for all configured services',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Integration statuses' } },
      },
    },
    // ── Audit Logs ───────────────────────────────────────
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
    { name: 'Dashboard', description: 'Dashboard metrics, charts, and activity feed' },
    { name: 'Analytics', description: 'Traffic analytics and data export' },
    { name: 'Notifications', description: 'User notification management' },
    { name: 'Settings', description: 'User settings and preferences' },
    { name: 'Integrations', description: 'API keys and integration status' },
    { name: 'Webhooks', description: 'User webhook management and delivery' },
    { name: 'Audit', description: 'Audit log entries' },
  ],
};

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const format = url.searchParams.get('format');
  const nonce = request.headers.get('x-nonce');
  const nonceAttr = nonce ? ` nonce="${escapeHtmlAttr(nonce)}"` : '';

  // Derive server URL from request origin so it's always accurate
  const origin = process.env.NEXT_PUBLIC_APP_URL || url.origin;
  const spec = { ...openApiSpec, servers: [{ url: origin, description: 'Current environment' }] };
  const pageTitle = escapeHtmlAttr(`${spec.info.title} Docs`);

  if (format === 'json') {
    return NextResponse.json(spec);
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${pageTitle}</title>
</head>
<body>
  <script${nonceAttr} id="api-reference" data-url="/api/docs?format=json"></script>
  <script${nonceAttr}
    src="https://cdn.jsdelivr.net/npm/@scalar/api-reference@1.25.130"
    integrity="sha384-oyL8y2b0EvVxYsvg2qNlT8xHcsvmySaljIklWvbATuTrccZSyvWnsPnmOunYQL2R"
    crossorigin="anonymous"></script>
</body>
</html>`;

  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
