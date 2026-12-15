import nodemailer, { type Transporter } from 'nodemailer';
import { logger } from '@/lib/logger';
import { SITE_CONFIG } from '@/lib/site-config';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

export async function sendEmail(options: EmailOptions): Promise<void> {
  const smtpHost = process.env.SMTP_HOST;

  if (!smtpHost) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('SMTP_HOST is required in production for transactional email');
    }

    // Dev mode: log the plain-text preview so local developers can test auth links
    // without configuring SMTP. Keep previews out of production logs if SMTP
    // is accidentally unset there, because auth email text contains tokens.
    const logPreviewText =
      process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test';
    const logContext =
      logPreviewText && options.text
        ? { subject: options.subject, previewText: options.text }
        : { subject: options.subject };
    logger.info(logContext, 'Email (dev mode - not sent)');
    return;
  }

  const from = process.env.SMTP_FROM || 'noreply@example.com';

  try {
    await getTransporter().sendMail({
      from,
      to: options.to,
      subject: options.subject,
      html: options.html,
      ...(options.text ? { text: options.text } : {}),
    });
    logger.info({ subject: options.subject }, 'Email sent');
  } catch (error) {
    logger.error({ subject: options.subject, err: error }, 'Failed to send email');
    throw error;
  }
}

/**
 * Escape HTML metacharacters in user-supplied strings before interpolation
 * into email bodies. Prevents stored-XSS-style vectors via display name,
 * comment content, etc. — most modern clients sandbox aggressively, but
 * Outlook desktop and older Gmail clients have rendered active content
 * from `<img onerror>` and CSS injection in the past.
 */
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ─── Shared email layout ────────────────────────────────────────────────
//
// Every transactional email flows through `buildEmailHtml` so the branding,
// footer, and accent colour stay consistent across all templates. The
// function returns both an inlined-CSS HTML body (Outlook desktop / older
// Gmail compatible — no <link>, no <style> in <head>) AND a plain-text
// fallback that mirrors the content. The text fallback is what Apple Mail's
// "low data mode" and most screen-reader-only clients render, so it is not
// optional.
//
// Design tokens are intentionally inlined as literal hex values rather than
// pulled from CSS variables — email clients do not honour custom properties,
// and the few that do (Apple Mail, modern Outlook web) strip them out of
// <head> styles. Use the brand accent the developer set on
// `SITE_CONFIG.theme?.accent` (fall back to a neutral slate so an unbranded
// or empty-accent developer still ships a readable email).

interface EmailLayoutInput {
  /** Hero heading shown at the top of the email body. */
  heading: string;
  /** One or more body paragraphs. Pre-escaped HTML expected. */
  bodyHtmlParagraphs: readonly string[];
  /** Optional CTA button (label + href). Both required to render the button. */
  cta?: { label: string; href: string };
  /** Plain-text body paragraphs (paragraph break = blank line). */
  textParagraphs: readonly string[];
}

interface BuiltEmail {
  html: string;
  text: string;
}

interface ThemeSiteConfig {
  theme?: { accent?: string; emailAccent?: string };
}

const EMAIL_ACCENT_FALLBACK = '#0f172a';

function isEmailSafeColor(value: string | undefined): value is string {
  const color = value?.trim();
  if (!color) {
    return false;
  }

  return (
    /^#[0-9a-f]{3}(?:[0-9a-f]{3})?(?:[0-9a-f]{2})?$/i.test(color) ||
    /^rgba?\(\s*(?:\d{1,3}\s*,\s*){2}\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/i.test(color)
  );
}

function brandAccent(): string {
  // SITE_CONFIG is a `const` literal; theme is optional and not declared on
  // every template. Read it through a narrow type rather than indexing via
  // string to keep the strict-mode build green. `||` (not `??`) so an empty
  // string developer override still lands on the neutral fallback. HTML email
  // clients do not reliably support OKLCH/CSS variables, so only emit
  // conventional hex/rgb colours into inline email CSS.
  const themeBlock = (SITE_CONFIG as unknown as ThemeSiteConfig).theme;
  if (isEmailSafeColor(themeBlock?.emailAccent)) {
    return themeBlock.emailAccent;
  }
  if (isEmailSafeColor(themeBlock?.accent)) {
    return themeBlock.accent;
  }
  return EMAIL_ACCENT_FALLBACK;
}

function legalEntityFooterHtml(): string {
  const le = SITE_CONFIG.legalEntity;
  const supportEmail = SITE_CONFIG.contact.support;
  const productName = escapeHtml(SITE_CONFIG.productName);
  const companyName = escapeHtml(le.companyName);
  const address = escapeHtml(le.registeredAddress);
  const supportEmailSafe = escapeHtml(supportEmail);
  const companyNumberLine = le.companyNumber
    ? `Company number: ${escapeHtml(le.companyNumber)}${le.placeOfRegistration ? ` &middot; Registered in ${escapeHtml(le.placeOfRegistration)}` : ''}`
    : '';

  return `
    <hr style="border:0;border-top:1px solid #e2e8f0;margin:32px 0 16px" />
    <p style="color:#64748b;font-size:12px;line-height:1.6;margin:0 0 4px;font-family:-apple-system,Segoe UI,Roboto,sans-serif">
      <strong>${productName}</strong> &middot; ${companyName}
    </p>
    ${companyNumberLine ? `<p style="color:#94a3b8;font-size:11px;line-height:1.6;margin:0 0 4px;font-family:-apple-system,Segoe UI,Roboto,sans-serif">${companyNumberLine}</p>` : ''}
    <p style="color:#94a3b8;font-size:11px;line-height:1.6;margin:0 0 4px;font-family:-apple-system,Segoe UI,Roboto,sans-serif">${address}</p>
    <p style="color:#94a3b8;font-size:11px;line-height:1.6;margin:0;font-family:-apple-system,Segoe UI,Roboto,sans-serif">
      Need help? <a href="mailto:${supportEmailSafe}" style="color:${brandAccent()};text-decoration:underline">${supportEmailSafe}</a>
    </p>
  `;
}

function legalEntityFooterText(): string {
  const le = SITE_CONFIG.legalEntity;
  const lines: string[] = [`${SITE_CONFIG.productName} | ${le.companyName}`];
  if (le.companyNumber) {
    const reg = le.placeOfRegistration ? ` (Registered in ${le.placeOfRegistration})` : '';
    lines.push(`Company number: ${le.companyNumber}${reg}`);
  }
  lines.push(le.registeredAddress);
  lines.push(`Support: ${SITE_CONFIG.contact.support}`);
  return lines.join('\n');
}

function appUrl(path: string): string {
  const normalisedPath = path.startsWith('/') ? path : `/${path}`;
  const base = process.env.NEXT_PUBLIC_APP_URL ?? SITE_CONFIG.urls.home;
  try {
    return new URL(normalisedPath, base).toString();
  } catch {
    return new URL(normalisedPath, 'http://localhost:3000').toString();
  }
}

export function buildEmailHtml(input: EmailLayoutInput): BuiltEmail {
  const accent = brandAccent();
  const productNameSafe = escapeHtml(SITE_CONFIG.productName);
  const headingSafe = escapeHtml(input.heading);
  const ctaHrefSafe = input.cta ? escapeHtml(input.cta.href) : '';

  const ctaHtml = input.cta
    ? `
      <div style="margin:24px 0">
        <a href="${ctaHrefSafe}" style="display:inline-block;background:${accent};color:#ffffff;padding:12px 20px;border-radius:6px;text-decoration:none;font-weight:600;font-family:-apple-system,Segoe UI,Roboto,sans-serif;font-size:14px">${escapeHtml(input.cta.label)}</a>
      </div>
    `
    : '';

  const paragraphsHtml = input.bodyHtmlParagraphs
    .map(
      (p) =>
        `<p style="color:#0f172a;font-size:14px;line-height:1.6;margin:0 0 12px;font-family:-apple-system,Segoe UI,Roboto,sans-serif">${p}</p>`,
    )
    .join('\n');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${productNameSafe}</title>
</head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:-apple-system,Segoe UI,Roboto,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f8fafc;padding:24px 0">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:8px;border:1px solid #e2e8f0;overflow:hidden">
          <tr>
            <td style="padding:24px 32px;border-bottom:1px solid #f1f5f9">
              <span style="display:inline-block;font-weight:700;font-size:18px;color:${accent};letter-spacing:-0.01em;font-family:-apple-system,Segoe UI,Roboto,sans-serif">${productNameSafe}</span>
            </td>
          </tr>
          <tr>
            <td style="padding:32px">
              <h1 style="color:#0f172a;font-size:20px;line-height:1.3;margin:0 0 16px;font-family:-apple-system,Segoe UI,Roboto,sans-serif;letter-spacing:-0.01em">${headingSafe}</h1>
              ${paragraphsHtml}
              ${ctaHtml}
              ${legalEntityFooterHtml()}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const textLines: string[] = [
    SITE_CONFIG.productName,
    '',
    input.heading,
    '',
    ...input.textParagraphs.flatMap((p, i, arr) => (i < arr.length - 1 ? [p, ''] : [p])),
  ];
  if (input.cta) {
    textLines.push('', `${input.cta.label}: ${input.cta.href}`);
  }
  textLines.push('', '---', legalEntityFooterText());
  const text = textLines.join('\n');

  return { html, text };
}

// ─── Templates ────────────────────────────────────────────────────────────

export function passwordResetEmail(resetUrl: string): {
  subject: string;
  html: string;
  text: string;
} {
  const product = SITE_CONFIG.productName;
  const built = buildEmailHtml({
    heading: 'Reset your password',
    bodyHtmlParagraphs: [
      `Click the button below to reset your ${escapeHtml(product)} password. This link expires in 15 minutes.`,
      `If you didn't request this, you can safely ignore this email. Your password has not changed.`,
    ],
    cta: { label: 'Reset password', href: resetUrl },
    textParagraphs: [
      `Click the link below to reset your ${product} password. This link expires in 15 minutes.`,
      `If you didn't request this, you can safely ignore this email. Your password has not changed.`,
    ],
  });
  return { subject: `Reset your ${product} password`, ...built };
}

export function magicLinkEmail(loginUrl: string): { subject: string; html: string; text: string } {
  const product = SITE_CONFIG.productName;
  const built = buildEmailHtml({
    heading: 'Sign in',
    bodyHtmlParagraphs: [
      `Click the button below to sign in to ${escapeHtml(product)}. This link expires in 15 minutes.`,
      `If you didn't request this, you can safely ignore this email.`,
    ],
    cta: { label: 'Sign in', href: loginUrl },
    textParagraphs: [
      `Click the link below to sign in to ${product}. This link expires in 15 minutes.`,
      `If you didn't request this, you can safely ignore this email.`,
    ],
  });
  return { subject: `Your ${product} sign-in link`, ...built };
}

export function verificationEmail(verifyUrl: string): {
  subject: string;
  html: string;
  text: string;
} {
  const product = SITE_CONFIG.productName;
  const built = buildEmailHtml({
    heading: 'Verify your email',
    bodyHtmlParagraphs: [
      `Click the button below to verify your email address for ${escapeHtml(product)}.`,
    ],
    cta: { label: 'Verify email', href: verifyUrl },
    textParagraphs: [`Click the link below to verify your email address for ${product}.`],
  });
  return { subject: `Verify your ${product} email`, ...built };
}

export function welcomeEmail(name: string): { subject: string; html: string; text: string } {
  const product = SITE_CONFIG.productName;
  const safeName = escapeHtml(name);
  const built = buildEmailHtml({
    heading: `Welcome, ${safeName}!`,
    bodyHtmlParagraphs: [
      `You're now part of ${escapeHtml(product)}. Get started by exploring your dashboard and completing your profile.`,
      `If you have questions, reply to this email or contact our support team below.`,
    ],
    cta: { label: 'Complete your profile', href: appUrl('/settings') },
    textParagraphs: [
      `You're now part of ${product}. Get started by exploring your dashboard and completing your profile.`,
      `If you have questions, reply to this email or contact our support team.`,
    ],
  });
  return { subject: `Welcome to ${product}!`, ...built };
}
