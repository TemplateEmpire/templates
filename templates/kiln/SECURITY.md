# Security Policy

## Supported Versions

This template is supported through the latest published release. Before opening a
security report, reproduce the issue on the latest version and include the
version from `package.json`.

## Reporting a Vulnerability

Send vulnerability reports to the security contact configured in
`src/lib/site-config.ts` after you replace it with your production contact
address. In your own deployment, use the private security reporting channel your
organisation exposes to customers.

Include:

- A short description of the issue and affected route or component
- Reproduction steps
- Impact and any known exploit preconditions
- Relevant request/response samples with secrets redacted

Do not include passwords, API keys, refresh tokens, Stripe secrets, or customer
personal data in the report.

## Security Baseline

The template ships with httpOnly refresh cookies, short-lived access tokens,
OAuth state signing, password hashing, rate limiting, CSRF protection, strict
security headers, audit logging, Stripe webhook signature verification, and
validated file uploads. You remain responsible for production secret
rotation, provider configuration, dependency updates, and incident response.
