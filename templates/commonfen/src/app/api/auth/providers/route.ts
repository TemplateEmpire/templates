import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { SITE_CONFIG } from '@/lib/site-config';

// OAuth provider availability for the login/register UI.
//
// NOTE: as of v1.2.7 the auth UI always renders both OAuth buttons regardless
// of this endpoint's response — see `src/components/forms/oauth-buttons.tsx`.
// This route remains in place so admin tooling and integration tests can still
// query which credential pairs are configured; clicking a button with missing
// credentials redirects to `/login?oauth=not-configured&provider=...` from
// the start route (browser-friendly UI flow, not a raw API error).
//
// Behaviour now also AND-gates on `SITE_CONFIG.auth.allowOAuth` so a Social / Community
// buyer who later flips OAuth off gets a coherent answer (false, false) here
// and the provider buttons disappear via the existing UI fetch path.

export async function GET() {
  try {
    const oauthAllowed = SITE_CONFIG.auth.allowOAuth;
    return jsonResponse({
      google: oauthAllowed && !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
      github: oauthAllowed && !!(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET),
      magicLink: SITE_CONFIG.auth.allowMagicLink,
      selfRegistration: SITE_CONFIG.auth.allowSelfRegistration,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
