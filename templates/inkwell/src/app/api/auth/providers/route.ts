import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { SITE_CONFIG } from '@/lib/site-config';

export async function GET() {
  try {
    // OAuth provider availability is the AND of (a) developer's env-var config and
    // (b) the template's `auth.allowOAuth` flag. Templates that opt out of OAuth
    // (e.g. Admin Dashboard Nexus admin dashboard) report `false` here even if env vars
    // are set, so the login UI hides the provider buttons. Same for magic-link.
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
