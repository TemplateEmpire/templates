// @vitest-environment node
import { NextRequest } from 'next/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/auth/get-session', () => ({
  requireAdmin: vi.fn(async () => ({
    userId: 'admin-user',
    email: 'admin@example.com',
    role: 'admin',
  })),
}));

describe('booking API routes', () => {
  it('lists public services and availability', async () => {
    const servicesRoute = await import('@/app/api/bookings/public/services/route');
    const servicesResponse = await servicesRoute.GET();
    const servicesBody = await servicesResponse.json() as { data: { services: Array<{ slug: string }> } };
    expect(servicesResponse.status).toBe(200);
    expect(servicesBody.data.services[0]?.slug).toBe('discovery-call');

    const availabilityRoute = await import('@/app/api/bookings/public/availability/route');
    const request = new NextRequest('http://localhost/api/bookings/public/availability?service=discovery-call');
    const availabilityResponse = await availabilityRoute.GET(request);
    const availabilityBody = await availabilityResponse.json() as { data: { availableSlots: Array<{ localTime: string }> } };
    expect(availabilityBody.data.availableSlots.map((slot) => slot.localTime)).toContain('10:30');
  });

  it('creates a public booking without auth', async () => {
    const availabilityRoute = await import('@/app/api/bookings/public/availability/route');
    const availabilityRequest = new NextRequest('http://localhost/api/bookings/public/availability?service=strategy-session');
    const availabilityResponse = await availabilityRoute.GET(availabilityRequest);
    const availabilityBody = await availabilityResponse.json() as { data: { availableSlots: Array<{ id: string; localTime: string }> } };
    const slot = availabilityBody.data.availableSlots.find((item) => item.localTime === '13:00')!;

    const { POST } = await import('@/app/api/bookings/public/book/route');
    const request = new NextRequest('http://localhost/api/bookings/public/book', {
      method: 'POST',
      body: JSON.stringify({
        serviceSlug: 'strategy-session',
        slotId: slot.id,
        customer: { name: 'Buyer Example', email: 'buyer@example.com', timezone: 'Europe/London' },
      }),
    });

    const response = await POST(request);
    const body = await response.json() as {
      data: { id: string; managementToken?: string; confirmation: { calendarFile: string } };
    };

    expect(response.status).toBe(201);
    expect(body.data.id).toMatch(/^bk_/);
    expect(body.data.managementToken).toEqual(expect.any(String));
    expect(body.data.confirmation.calendarFile).toContain('.ics');

    const detailRoute = await import('@/app/api/bookings/public/[id]/route');
    await expect(detailRoute.GET(
      new NextRequest(`http://localhost/api/bookings/public/${body.data.id}`),
      { params: Promise.resolve({ id: body.data.id }) },
    )).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
    const authedDetailResponse = await detailRoute.GET(
      new NextRequest(`http://localhost/api/bookings/public/${body.data.id}?token=${body.data.managementToken}`),
      { params: Promise.resolve({ id: body.data.id }) },
    );

    expect(authedDetailResponse.status).toBe(200);
  });

  it('exports admin booking CSV', async () => {
    const { GET } = await import('@/app/api/bookings/admin/export/route');
    const request = new NextRequest('http://localhost/api/bookings/admin/export');
    const response = await GET(request);
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toContain('text/csv');
    expect(await response.text()).toContain('customer_name');
  });
});
