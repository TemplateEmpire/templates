'use client';

import { SITE_CONFIG } from '@/lib/site-config';

// OAuth provider buttons — rendered in the form so buyers see the OAuth
// surface in the demo (matches marketing). When env credentials are missing
// the click hits /api/auth/oauth/{provider} which returns a clean 501
// OAUTH_NOT_CONFIGURED — the buyer gets a clear "configure GOOGLE_CLIENT_ID
// in .env" message rather than a fake/mock flow.
//
// As of v1.5, the buttons also AND-gate on `SITE_CONFIG.auth.allowOAuth`.
// A buyer who flips that flag to `false` sees no buttons at all and the
// `/api/auth/oauth/*` routes return 404 — the OAuth surface disappears.

interface Providers {
  google: boolean;
  github: boolean;
}

export function useOAuthProviders(): Providers {
  if (!SITE_CONFIG.auth.allowOAuth) return { google: false, github: false };
  // Always show both when the flag is on. Buyers can hide a provider by
  // deleting its button or wrapping the OAuthButtons render with their own
  // check on .env values.
  return { google: true, github: true };
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 48 48">
      <path
        className="fill-oauth-google-red"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        className="fill-oauth-google-blue"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        className="fill-oauth-google-yellow"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        className="fill-oauth-google-green"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

function GitHubMark() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M12 .5C5.37.5 0 5.87 0 12.5c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58 0-.29-.01-1.05-.02-2.06-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.23 1.84 1.23 1.07 1.83 2.8 1.3 3.48.99.11-.78.42-1.3.76-1.6-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.23-3.22-.12-.3-.54-1.52.12-3.17 0 0 1-.32 3.3 1.23.96-.27 1.98-.4 3-.4 1.02 0 2.04.13 3 .4 2.3-1.55 3.3-1.23 3.3-1.23.66 1.65.24 2.87.12 3.17.77.84 1.23 1.91 1.23 3.22 0 4.61-2.81 5.63-5.49 5.92.43.37.81 1.1.81 2.22 0 1.6-.02 2.89-.02 3.29 0 .32.22.7.83.58C20.56 22.29 24 17.79 24 12.5 24 5.87 18.63.5 12 .5z" />
    </svg>
  );
}

interface OAuthButtonsProps {
  providers: Providers;
  mode: 'signin' | 'signup';
}

export function OAuthButtons({ providers, mode }: OAuthButtonsProps) {
  if (!providers.google && !providers.github) return null;
  const verb = mode === 'signin' ? 'Continue' : 'Sign up';

  return (
    <>
      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <span className="w-full border-t border-border/60" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-background px-3 text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Or continue with
          </span>
        </div>
      </div>
      <div className={`grid gap-2 ${providers.google && providers.github ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {providers.google && (
          <a
            href="/api/auth/oauth/google"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <GoogleMark />
            {verb} with Google
          </a>
        )}
        {providers.github && (
          <a
            href="/api/auth/oauth/github"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <GitHubMark />
            {verb} with GitHub
          </a>
        )}
      </div>
    </>
  );
}
