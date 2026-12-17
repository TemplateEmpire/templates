import { readFile } from 'fs/promises';
import path from 'path';
import { afterEach, describe, expect, it, vi } from 'vitest';

const root = process.cwd();

async function readProjectFile(file: string): Promise<string> {
  return readFile(path.join(root, file), 'utf8');
}

describe('production upload configuration', () => {
  afterEach(() => {
    delete process.env.UPLOAD_PROVIDER;
    vi.resetModules();
  });

  it('mounts the local media paths used by scoped uploads and avatars', async () => {
    const dockerfile = await readProjectFile('Dockerfile');
    const compose = await readProjectFile('docker-compose.prod.yml');

    expect(dockerfile).toContain('mkdir -p /app/uploads');
    expect(compose).toContain('prod-uploads:/app/uploads');
    expect(compose).toContain('prod-avatars:/app/public/avatars');
  });

  it('uses the S3 env names read by the social upload service', async () => {
    const compose = await readProjectFile('docker-compose.prod.yml');
    const envExample = await readProjectFile('.env.example');
    const config = `${compose}\n${envExample}`;

    expect(compose).toContain('S3_ACCESS_KEY_ID');
    expect(compose).toContain('S3_SECRET_ACCESS_KEY');
    expect(envExample).toContain('S3_ACCESS_KEY_ID=""');
    expect(envExample).toContain('S3_SECRET_ACCESS_KEY=""');
    expect(config).not.toContain('S3_ACCESS_KEY=""');
    expect(config).not.toContain('S3_SECRET_KEY=""');
  });

  it('lets SITE_CONFIG uploads select the env storage provider', async () => {
    process.env.UPLOAD_PROVIDER = 's3';
    vi.resetModules();

    const { SITE_CONFIG } = await import('@/lib/site-config');

    expect(SITE_CONFIG.uploads.provider).toBe('s3');
  });

  it('persists stable avatar URLs instead of expiring signed URLs', async () => {
    const avatarRoute = await readProjectFile('src/app/api/users/me/avatar/route.ts');

    expect(avatarRoute).toContain('persistAvatar');
    expect(avatarRoute).not.toContain('getSignedUrl');
  });
});
