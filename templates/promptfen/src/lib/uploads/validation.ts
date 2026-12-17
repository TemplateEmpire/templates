/**
 * Server-side file validation for the uploads primitive.
 *
 * Never trust the MIME type the client claims — read the first bytes of the
 * buffer and compare to known signatures. Returns the DETECTED MIME, not the
 * claimed one. Callers feed the detected MIME into the allowlist.
 *
 * WebP detection MUST check both the RIFF prefix AND the `WEBP` marker;
 * checking only RIFF accepts WAV/AVI/ANI containers and serves them as
 * image/webp. The existing avatar route at src/app/api/users/me/avatar/route.ts
 * already does this; this module is the single source of truth going
 * forward.
 *
 * Magic-byte coverage (Phase 3.6 MVP):
 *   image/png, image/jpeg, image/gif, image/webp,
 *   application/pdf, video/mp4, audio/mpeg, application/zip,
 *   text/plain (UTF-8 sniff fallback).
 *
 * Deferred (Phase 5+): image/svg+xml (XML sniff + svg-element check),
 * image/avif, application/msword variants (the .docx ZIP is detected as
 * application/zip; the allowlist decides whether that's acceptable).
 */

export interface ValidationOpts {
  /** Hard size cap in bytes. Set to Infinity to skip the size check. */
  maxSizeBytes: number;
  /** Explicit MIME allowlist or '*' for any detected MIME. */
  allowedMimeTypes: string[] | '*';
}

export interface ValidationResult {
  ok: boolean;
  error?: string;
  /** The MIME type detected from magic bytes, regardless of the claimed type. */
  detectedMimeType?: string;
}

/**
 * Validate an upload buffer against size + MIME allowlist constraints.
 * Returns `ok: false` with an `error` string if any check fails.
 */
export function validateUpload(
  buffer: Buffer,
  claimedMimeType: string,
  opts: ValidationOpts,
): ValidationResult {
  if (buffer.length === 0) {
    return { ok: false, error: 'File is empty' };
  }
  if (opts.maxSizeBytes !== Infinity && buffer.length > opts.maxSizeBytes) {
    return {
      ok: false,
      error: `File exceeds maximum size of ${opts.maxSizeBytes} bytes`,
    };
  }

  const detected = detectMimeType(buffer);
  if (!detected) {
    return {
      ok: false,
      error: `Could not determine file type from contents (claimed: ${claimedMimeType || 'none'})`,
    };
  }

  if (opts.allowedMimeTypes !== '*') {
    if (!opts.allowedMimeTypes.includes(detected)) {
      return {
        ok: false,
        error: `File type ${detected} is not allowed`,
        detectedMimeType: detected,
      };
    }
  }

  return { ok: true, detectedMimeType: detected };
}

// ─── Magic-byte detector ───────────────────────────────

/**
 * Detect MIME from buffer prefix. Returns null if no signature matches and
 * the bytes don't appear to be UTF-8 text.
 *
 * Note: application/zip (PK\03\04) is shared by JAR, APK, DOCX/XLSX/PPTX,
 * EPUB, and most other "ZIP-of-stuff" formats. We return application/zip
 * for all of them; callers needing a finer distinction must inspect the
 * archive contents themselves (out of scope here).
 */
export function detectMimeType(buffer: Buffer): string | null {
  if (buffer.length === 0) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }

  // JPEG: FF D8 FF
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return 'image/jpeg';
  }

  // GIF87a / GIF89a: 47 49 46 38 (37|39) 61
  if (
    buffer.length >= 6 &&
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38 &&
    (buffer[4] === 0x37 || buffer[4] === 0x39) &&
    buffer[5] === 0x61
  ) {
    return 'image/gif';
  }

  // WebP: RIFF (0..3) + WEBP marker at (8..11). Pitfall P124 — both must
  // match or we serve WAV/AVI/ANI as image/webp.
  if (
    buffer.length >= 12 &&
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return 'image/webp';
  }

  // PDF: 25 50 44 46 2D  (%PDF-)
  if (
    buffer.length >= 5 &&
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46 &&
    buffer[4] === 0x2d
  ) {
    return 'application/pdf';
  }

  // MP4: at offset 4: 66 74 79 70 ('ftyp'). The size field at 0..3 is not
  // a fixed value; only the 'ftyp' atom marker at offset 4 is reliable.
  if (
    buffer.length >= 12 &&
    buffer[4] === 0x66 &&
    buffer[5] === 0x74 &&
    buffer[6] === 0x79 &&
    buffer[7] === 0x70
  ) {
    return 'video/mp4';
  }

  // MP3: FF FB / FF F3 / FF F2 (frame sync) OR ID3 tag (49 44 33)
  if (
    buffer.length >= 3 &&
    buffer[0] === 0x49 &&
    buffer[1] === 0x44 &&
    buffer[2] === 0x33
  ) {
    return 'audio/mpeg';
  }
  if (
    buffer.length >= 2 &&
    buffer[0] === 0xff &&
    (buffer[1] === 0xfb || buffer[1] === 0xf3 || buffer[1] === 0xf2)
  ) {
    return 'audio/mpeg';
  }

  // ZIP / Office / APK / EPUB: 50 4B 03 04
  if (
    buffer.length >= 4 &&
    buffer[0] === 0x50 &&
    buffer[1] === 0x4b &&
    buffer[2] === 0x03 &&
    buffer[3] === 0x04
  ) {
    return 'application/zip';
  }

  // Plain-text fallback: examine the first 1KB. If every byte is a valid
  // UTF-8 codepoint with no NUL, treat as text/plain.
  const sniffWindow = buffer.subarray(0, Math.min(buffer.length, 1024));
  if (looksLikeUtf8Text(sniffWindow)) {
    return 'text/plain';
  }

  return null;
}

function looksLikeUtf8Text(buffer: Buffer): boolean {
  if (buffer.length === 0) return false;
  // Reject NUL bytes (binaries almost always have them; text very rarely).
  if (buffer.includes(0x00)) return false;

  try {
    const decoded = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
    // Count printable / whitespace characters; if >95% are printable, it's text.
    let printable = 0;
    for (const codePoint of decoded) {
      const cp = codePoint.codePointAt(0)!;
      if (
        (cp >= 0x20 && cp < 0x7f) ||
        cp === 0x09 ||
        cp === 0x0a ||
        cp === 0x0d ||
        cp >= 0x80
      ) {
        printable++;
      }
    }
    return printable / decoded.length > 0.95;
  } catch {
    return false;
  }
}
