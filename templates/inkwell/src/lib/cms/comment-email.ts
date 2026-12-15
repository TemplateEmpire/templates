import { buildEmailHtml, sendEmail } from '@/lib/email';
import { SITE_CONFIG } from '@/lib/site-config';

interface CommentNotificationInput {
  to: string;
  postTitle: string;
  postUrl: string;
  commenterName: string;
  excerpt: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function sendCommentNotification(input: CommentNotificationInput): Promise<void> {
  const product = SITE_CONFIG.productName;
  const built = buildEmailHtml({
    heading: 'New comment awaiting moderation',
    bodyHtmlParagraphs: [
      `<strong>${escapeHtml(input.commenterName)}</strong> commented on <strong>${escapeHtml(input.postTitle)}</strong>.`,
      `<blockquote>${escapeHtml(input.excerpt)}</blockquote>`,
    ],
    cta: { label: 'Review comment', href: input.postUrl },
    textParagraphs: [
      `${input.commenterName} commented on "${input.postTitle}".`,
      `> ${input.excerpt}`,
    ],
  });

  await sendEmail({
    to: input.to,
    subject: `New ${product} comment awaiting moderation`,
    html: built.html,
    text: built.text,
  });
}
