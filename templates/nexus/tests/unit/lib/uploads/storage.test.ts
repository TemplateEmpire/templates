import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdtemp, rm, readFile } from 'fs/promises';
import os from 'os';
import path from 'path';
import {
  assertSafeStorageKey,
  buildStorageKey,
  getLocalUploadsDir,
  getStorageDriver,
} from '@/lib/uploads/storage';

describe('uploads/storage - assertSafeStorageKey (path-traversal guard)', () => {
  it('accepts safe relative keys', () => {
    expect(() => assertSafeStorageKey('uploads/abc123.png')).not.toThrow();
    expect(() => assertSafeStorageKey('uploads/foo/bar/baz.pdf')).not.toThrow();
    expect(() => assertSafeStorageKey('a-b_c.txt')).not.toThrow();
  });

  it('rejects parent-directory traversal', () => {
    expect(() => assertSafeStorageKey('../etc/passwd')).toThrow();
    expect(() => assertSafeStorageKey('uploads/../../secrets')).toThrow();
  });

  it('rejects absolute paths', () => {
    expect(() => assertSafeStorageKey('/etc/passwd')).toThrow();
    expect(() => assertSafeStorageKey('\\windows\\system32')).toThrow();
  });

  it('rejects null bytes and unsafe characters', () => {
    expect(() => assertSafeStorageKey('uploads/a\0.png')).toThrow();
    expect(() => assertSafeStorageKey('uploads/$(whoami)')).toThrow();
    expect(() => assertSafeStorageKey('uploads/foo bar.png')).toThrow();
  });

  it('rejects empty and over-long keys', () => {
    expect(() => assertSafeStorageKey('')).toThrow();
    expect(() => assertSafeStorageKey('a'.repeat(513))).toThrow();
  });
});

describe('uploads/storage - buildStorageKey', () => {
  it('uses MIME-derived extension when available', () => {
    const key = buildStorageKey({
      userId: 'user-1',
      filename: 'whatever.unknown',
      mimeType: 'image/png',
    });
    expect(key.endsWith('.png')).toBe(true);
    expect(key.startsWith('uploads/')).toBe(true);
  });

  it('falls back to the filename extension for unknown MIME', () => {
    const key = buildStorageKey({
      userId: 'user-1',
      filename: 'doc.epub',
      mimeType: 'application/octet-stream',
    });
    expect(key.endsWith('.epub')).toBe(true);
  });

  it('clusters keys per user via a hashed prefix', () => {
    const a = buildStorageKey({ userId: 'user-1', filename: 'a.png', mimeType: 'image/png' });
    const b = buildStorageKey({ userId: 'user-1', filename: 'b.png', mimeType: 'image/png' });
    const c = buildStorageKey({ userId: 'user-2', filename: 'c.png', mimeType: 'image/png' });
    const segA = a.split('/')[1];
    const segB = b.split('/')[1];
    const segC = c.split('/')[1];
    expect(segA).toBe(segB);
    expect(segA).not.toBe(segC);
  });
});

describe('uploads/storage - local driver round-trip', () => {
  let tmpDir: string;
  const originalCwd = process.cwd();

  beforeEach(async () => {
    tmpDir = await mkdtemp(path.join(os.tmpdir(), 'te-uploads-'));
    process.chdir(tmpDir);
    // localUploadsDir is captured at module-load time, so we need to clean up
    // both the cwd-based dir and the captured one if they differ.
  });

  afterEach(async () => {
    process.chdir(originalCwd);
    await rm(tmpDir, { recursive: true, force: true }).catch(() => undefined);
  });

  it('writes, reads, and deletes a file', async () => {
    const driver = getStorageDriver('local');
    const key = 'uploads/test/round-trip.txt';
    const buffer = Buffer.from('Hello, uploads!', 'utf8');

    const result = await driver.upload({ buffer, key, mimeType: 'text/plain' });
    expect(result.key).toBe(key);
    expect(result.url).toContain(key);
    expect(result.size).toBe(buffer.length);

    // Verify the file exists at the (lazy) uploads dir under the test cwd.
    const filepath = path.join(getLocalUploadsDir(), key);
    const onDisk = await readFile(filepath);
    expect(onDisk.equals(buffer)).toBe(true);

    if (driver.read) {
      const read = await driver.read(key);
      expect(read.buffer.equals(buffer)).toBe(true);
    }

    await driver.delete(key);
    await expect(readFile(filepath)).rejects.toBeTruthy();
  });

  it('rejects path-traversal keys at upload time', async () => {
    const driver = getStorageDriver('local');
    await expect(
      driver.upload({
        buffer: Buffer.from('x'),
        key: '../../escape.txt',
        mimeType: 'text/plain',
      }),
    ).rejects.toThrow();
  });

  it('delete is idempotent on missing files', async () => {
    const driver = getStorageDriver('local');
    await expect(driver.delete('uploads/never/existed.txt')).resolves.toBeUndefined();
  });

  it('getSignedUrl returns the canonical local path', async () => {
    const driver = getStorageDriver('local');
    const url = await driver.getSignedUrl('uploads/foo/bar.png', 60);
    expect(url).toBe('/api/uploads/file/uploads/foo/bar.png');
  });
});

