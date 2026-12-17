import { notFound } from 'next/navigation';
import { jsonResponse } from '@/lib/api-utils';
import { getPublicBooking } from '@/lib/booking/service';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = new URL(request.url).searchParams.get('token');
  const booking = await getPublicBooking(id, token);
  if (!booking) notFound();
  return jsonResponse({ booking });
}
