// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

vi.mock('@/lib/auth/get-session', () => ({
  requireAdmin: vi.fn().mockResolvedValue({ userId: 'admin', role: 'admin', authMethod: 'access_token' }),
}));

vi.mock('@/lib/booking/service', () => ({
  addAdminNote: vi.fn().mockResolvedValue(null),
  updateBookingStatus: vi.fn().mockResolvedValue(null),
}));

function request(path: string, method: string) {
  return new NextRequest(`http://localhost${path}`, { method, body: '{}' });
}

describe('admin booking routes', () => {
  it('answers 404 when the booking to add a note to does not exist', async () => {
    const { POST } = await import('@/app/api/bookings/admin/notes/route');
    expect((await POST(request('/api/bookings/admin/notes', 'POST'))).status).toBe(404);
  });

  it('answers 404 when the booking to update does not exist', async () => {
    const { PATCH } = await import('@/app/api/bookings/admin/bookings/[id]/status/route');
    const response = await PATCH(request('/api/bookings/admin/bookings/missing/status', 'PATCH'), {
      params: Promise.resolve({ id: 'missing' }),
    });
    expect(response.status).toBe(404);
  });
});
