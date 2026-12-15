import { describe, expect, it } from 'vitest';
import { detectMimeType, validateUpload } from '@/lib/uploads/validation';

function bufFromBytes(bytes: number[]): Buffer {
  return Buffer.from(bytes);
}

describe('uploads/validation - magic-byte detection', () => {
  it('detects PNG', () => {
    const buf = bufFromBytes([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    expect(detectMimeType(buf)).toBe('image/png');
  });

  it('detects JPEG', () => {
    const buf = bufFromBytes([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0]);
    expect(detectMimeType(buf)).toBe('image/jpeg');
  });

  it('detects GIF87a', () => {
    const buf = bufFromBytes([0x47, 0x49, 0x46, 0x38, 0x37, 0x61, 0, 0]);
    expect(detectMimeType(buf)).toBe('image/gif');
  });

  it('detects GIF89a', () => {
    const buf = bufFromBytes([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0, 0]);
    expect(detectMimeType(buf)).toBe('image/gif');
  });

  it('detects WebP only when both RIFF prefix and WEBP marker present (P124)', () => {
    const valid = Buffer.alloc(20, 0);
    valid[0] = 0x52; valid[1] = 0x49; valid[2] = 0x46; valid[3] = 0x46;
    valid[8] = 0x57; valid[9] = 0x45; valid[10] = 0x42; valid[11] = 0x50;
    expect(detectMimeType(valid)).toBe('image/webp');

    // RIFF prefix without WEBP marker (e.g. WAV/AVI) must NOT be detected as WebP.
    const wav = Buffer.alloc(20, 0);
    wav[0] = 0x52; wav[1] = 0x49; wav[2] = 0x46; wav[3] = 0x46;
    wav[8] = 0x57; wav[9] = 0x41; wav[10] = 0x56; wav[11] = 0x45; // 'WAVE'
    expect(detectMimeType(wav)).not.toBe('image/webp');
  });

  it('detects PDF', () => {
    const buf = bufFromBytes([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]);
    expect(detectMimeType(buf)).toBe('application/pdf');
  });

  it('detects MP4 via ftyp atom at offset 4', () => {
    const buf = Buffer.alloc(32, 0);
    buf[4] = 0x66; buf[5] = 0x74; buf[6] = 0x79; buf[7] = 0x70;
    expect(detectMimeType(buf)).toBe('video/mp4');
  });

  it('detects MP3 (ID3 tag)', () => {
    const buf = bufFromBytes([0x49, 0x44, 0x33, 0x03, 0, 0, 0, 0]);
    expect(detectMimeType(buf)).toBe('audio/mpeg');
  });

  it('detects MP3 (frame sync FF FB)', () => {
    const buf = bufFromBytes([0xff, 0xfb, 0x90, 0x00]);
    expect(detectMimeType(buf)).toBe('audio/mpeg');
  });

  it('detects ZIP/Office (PK\\03\\04)', () => {
    const buf = bufFromBytes([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00]);
    expect(detectMimeType(buf)).toBe('application/zip');
  });

  it('falls back to text/plain for valid UTF-8 with no NUL bytes', () => {
    const buf = Buffer.from('Hello, world!\nThis is plain text.', 'utf8');
    expect(detectMimeType(buf)).toBe('text/plain');
  });

  it('returns null for unrecognised binary with NUL bytes', () => {
    const buf = bufFromBytes([0x00, 0xab, 0xcd, 0xef, 0x00, 0x00]);
    expect(detectMimeType(buf)).toBeNull();
  });

  it('returns null for empty buffer', () => {
    expect(detectMimeType(Buffer.alloc(0))).toBeNull();
  });
});

describe('uploads/validation - validateUpload', () => {
  const pngBuffer = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    Buffer.alloc(64, 0),
  ]);

  it('rejects an empty buffer', () => {
    const result = validateUpload(Buffer.alloc(0), 'image/png', {
      maxSizeBytes: 1024,
      allowedMimeTypes: '*',
    });
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/empty/i);
  });

  it('rejects buffers that exceed maxSizeBytes', () => {
    const result = validateUpload(pngBuffer, 'image/png', {
      maxSizeBytes: 4,
      allowedMimeTypes: '*',
    });
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/maximum size/i);
  });

  it('returns the DETECTED MIME, not the claimed one', () => {
    const result = validateUpload(pngBuffer, 'image/jpeg', {
      maxSizeBytes: 1_000_000,
      allowedMimeTypes: '*',
    });
    expect(result.ok).toBe(true);
    expect(result.detectedMimeType).toBe('image/png');
  });

  it('rejects MIME types not in the allowlist (using detected MIME)', () => {
    const result = validateUpload(pngBuffer, 'image/png', {
      maxSizeBytes: 1_000_000,
      allowedMimeTypes: ['image/jpeg'],
    });
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/not allowed/i);
    expect(result.detectedMimeType).toBe('image/png');
  });

  it('accepts MIME types in the allowlist', () => {
    const result = validateUpload(pngBuffer, 'image/png', {
      maxSizeBytes: 1_000_000,
      allowedMimeTypes: ['image/png', 'image/jpeg'],
    });
    expect(result.ok).toBe(true);
    expect(result.detectedMimeType).toBe('image/png');
  });

  it('rejects when claimed MIME differs from detected (forced by allowlist)', () => {
    const fakeJpegBuffer = pngBuffer; // PNG bytes claimed as JPEG by client
    const result = validateUpload(fakeJpegBuffer, 'image/jpeg', {
      maxSizeBytes: 1_000_000,
      allowedMimeTypes: ['image/jpeg'],
    });
    expect(result.ok).toBe(false);
    expect(result.detectedMimeType).toBe('image/png');
  });
});

