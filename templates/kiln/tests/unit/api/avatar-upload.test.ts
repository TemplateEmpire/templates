// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const mocks = vi.hoisted(() => ({
  createUpload: vi.fn(),
  deleteUpload: vi.fn(),
  getSignedUrl: vi.fn(),
  selectLimit: vi.fn(),
  updateSet: vi.fn(),
  updateWhere: vi.fn(),
  updateReturning: vi.fn(),
}));

vi.mock('@/lib/auth/get-session', () => ({
  requireSession: vi.fn(async () => ({ userId: 'user-avatar', role: 'user' })),
}));

vi.mock('@/lib/rate-limit', () => ({
  rateLimitResponse: vi.fn(async () => null),
  getClientIp: () => '127.0.0.1',
}));

vi.mock('@/services/uploads.service', () => ({
  createUpload: mocks.createUpload,
  deleteUpload: mocks.deleteUpload,
}));

vi.mock('@/lib/uploads/storage', () => ({
  getStorageDriver: () => ({
    getSignedUrl: mocks.getSignedUrl,
  }),
}));

vi.mock('@/lib/db', () => ({
  db: {
    select: vi.fn(() => ({
      from: () => ({
        where: () => ({
          limit: mocks.selectLimit,
        }),
      }),
    })),
    update: vi.fn(() => ({
      set: (values: unknown) => {
        mocks.updateSet(values);
        return {
          where: () => {
            mocks.updateWhere();
            return {
              returning: mocks.updateReturning,
            };
          },
        };
      },
    })),
  },
}));

vi.mock('sharp', () => ({
  default: vi.fn(() => ({
    metadata: vi.fn(async () => ({ width: 100, height: 100 })),
    resize: vi.fn().mockReturnThis(),
    jpeg: vi.fn().mockReturnThis(),
    toBuffer: vi.fn(async () => Buffer.from([0xff, 0xd8, 0xff, 0x00])),
  })),
}));

function avatarRequest(): NextRequest {
  const formData = new FormData();
  formData.set(
    'avatar',
    new File([new Uint8Array([0xff, 0xd8, 0xff, 0x00])], 'avatar.jpg', {
      type: 'image/jpeg',
    }),
  );

  return new NextRequest('http://localhost:3000/api/users/me/avatar', {
    method: 'POST',
    headers: { 'content-length': '1024' },
    body: formData,
  });
}

describe('POST /api/users/me/avatar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.createUpload.mockResolvedValue({
      id: 'upload-avatar-123',
      userId: 'user-avatar',
      filename: 'user-avatar-avatar.jpg',
      mimeType: 'image/jpeg',
      size: 4,
      storageKey: 'uploads/user/avatar.jpg',
      storageProvider: 's3',
      createdAt: new Date().toISOString(),
    });
    mocks.getSignedUrl.mockResolvedValue('https://signed.example/avatar.jpg?X-Amz-Expires=300');
    mocks.selectLimit.mockResolvedValue([{ avatarUrl: null }]);
    mocks.updateReturning.mockResolvedValue([{ id: 'user-avatar' }]);
  });

  it('stores a stable authenticated upload URL instead of an expiring signed URL', async () => {
    const { POST } = await import('@/app/api/users/me/avatar/route');

    const response = await POST(avatarRequest());
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(mocks.getSignedUrl).not.toHaveBeenCalled();
    expect(mocks.updateSet).toHaveBeenCalledWith(
      expect.objectContaining({
        avatarUrl: '/api/uploads/upload-avatar-123/download',
      }),
    );
    expect(mocks.deleteUpload).not.toHaveBeenCalled();
    expect(body.data.avatarUrl).toBe('/api/uploads/upload-avatar-123/download');
  });
});
