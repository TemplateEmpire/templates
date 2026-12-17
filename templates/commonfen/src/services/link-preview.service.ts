/**
 * URL unfurling — extract Open Graph metadata from a URL.
 *
 * Extracts og:title, og:description, og:image (and HTML meta fallbacks).
 * Called in a best-effort fire-and-forget after post creation; errors are
 * swallowed so a broken URL never prevents a post from being saved.
 *
 * Rate-limit: only the first URL found in the post content is fetched. The
 * fetch has a 5-second timeout and max 500 KB response to avoid abuse.
 */

import { db } from '@/lib/db';
import { posts } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { logger } from '@/lib/logger';
import { safeFetch } from '@/lib/ssrf-guard';

export interface LinkPreviewData {
  url: string;
  title: string | null;
  description: string | null;
  imageUrl: string | null;
}

const URL_REGEX = /https?:\/\/[^\s"<>()[\]{}]+/;
const FETCH_TIMEOUT_MS = 5000;
const MAX_RESPONSE_BYTES = 512 * 1024; // 500 KB

/** Extract the first URL from text content. Returns null if none found. */
export function extractFirstUrl(content: string): string | null {
  const m = content.match(URL_REGEX);
  return m ? (m[0] ?? null) : null;
}

function extractMeta(html: string, property: string): string | null {
  // og: property
  const ogMatch = html.match(new RegExp(`<meta[^>]+property=["']og:${property}["'][^>]+content=["']([^"']+)["']`, 'i'))
    ?? html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:${property}["']`, 'i'));
  if (ogMatch?.[1]) return ogMatch[1].trim();

  // <title> fallback for title
  if (property === 'title') {
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    if (titleMatch?.[1]) return titleMatch[1].trim();
  }

  // name= fallback for description
  if (property === 'description') {
    const metaMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)
      ?? html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
    if (metaMatch?.[1]) return metaMatch[1].trim();
  }

  return null;
}

/** Fetch OG metadata from a URL. Returns null on any failure. */
export async function fetchLinkPreview(url: string): Promise<LinkPreviewData | null> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    // safeFetch resolves DNS once and pins the connection to the first safe
    // address — closes the DNS-rebinding TOCTOU gap that a plain fetch has.
    // redirect:'manual' so Location headers don't bypass the SSRF guard. If we
    // ever follow redirects in the future, each Location target must be
    // re-validated through safeFetch's DNS-pinning path before being fetched.
    const resp = await safeFetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'facebookexternalhit/1.1 (link preview bot)' },
      redirect: 'manual',
    });
    clearTimeout(timeoutId);

    if (!resp || !resp.ok) return null;

    const contentType = resp.headers.get('content-type') ?? '';
    if (!contentType.includes('text/html')) return null;

    // Read up to MAX_RESPONSE_BYTES to avoid large downloads.
    const reader = resp.body?.getReader();
    if (!reader) return null;

    let html = '';
    let total = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value?.length ?? 0;
      html += new TextDecoder().decode(value);
      if (total > MAX_RESPONSE_BYTES) break;
    }
    reader.cancel();

    return {
      url,
      title: extractMeta(html, 'title'),
      description: extractMeta(html, 'description'),
      imageUrl: extractMeta(html, 'image'),
    };
  } catch {
    return null;
  }
}

/**
 * Best-effort link preview hydration. Fetches the first URL in the post
 * content and writes the result back to posts.link_preview. Errors are
 * swallowed. Designed to be called with void (fire-and-forget).
 */
export async function hydratePostLinkPreview(postId: string, content: string): Promise<void> {
  try {
    const url = extractFirstUrl(content);
    if (!url) return;

    const preview = await fetchLinkPreview(url);
    if (!preview) return;

    await db
      .update(posts)
      .set({ linkPreview: preview })
      .where(eq(posts.id, postId));
  } catch (err) {
    logger.warn({ err, postId }, 'link preview hydration failed (non-fatal)');
  }
}
