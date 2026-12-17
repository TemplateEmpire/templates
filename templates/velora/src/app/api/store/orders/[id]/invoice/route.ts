import { NextRequest, NextResponse } from 'next/server';
import { handleApiError } from '@/lib/api-utils';
import { getBrowserStreamSession } from '@/lib/auth/get-session';
import { formatMoney } from '@/lib/commerce/catalog';
import { buildOrderInvoice, getOrderForAccess, type StoreInvoice } from '@/lib/commerce/service';

function escapePdfText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[\r\n]+/g, ' ');
}

function pdfTextLine(text: string, y: number, size = 10, x = 48): string {
  return `BT /F1 ${size} Tf ${x} ${y} Td (${escapePdfText(text)}) Tj ET`;
}

function buildInvoicePdf(invoice: StoreInvoice): Buffer {
  const lines: string[] = [
    pdfTextLine(`Invoice ${invoice.invoiceNumber}`, 760, 18),
    pdfTextLine(`Order ${invoice.orderNumber} - ${invoice.issuedAt.slice(0, 10)}`, 734),
    pdfTextLine(`${invoice.customer.name} - ${invoice.customer.email}`, 712),
    pdfTextLine('Items', 676, 13),
  ];
  let y = 654;

  for (const line of invoice.lines) {
    lines.push(pdfTextLine(`${line.quantity} x ${line.productName} (${line.variantLabel})`, y));
    lines.push(pdfTextLine(formatMoney(line.lineCents, invoice.totals.currency), y, 10, 468));
    y -= 18;
  }

  y -= 16;
  const totals = [
    ['Subtotal', invoice.totals.subtotalCents],
    ['Discount', invoice.totals.discountCents],
    ['Shipping', invoice.totals.shippingCents],
    ['Tax', invoice.totals.taxCents],
    ['Total', invoice.totals.totalCents],
  ] as const;

  for (const [label, cents] of totals) {
    lines.push(pdfTextLine(
      `${label}: ${formatMoney(cents, invoice.totals.currency)}`,
      y,
      label === 'Total' ? 12 : 10,
    ));
    y -= 18;
  }

  const content = lines.join('\n');
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    `5 0 obj\n<< /Length ${Buffer.byteLength(content, 'utf8')} >>\nstream\n${content}\nendstream\nendobj\n`,
  ];

  const chunks = ['%PDF-1.4\n'];
  const offsets: number[] = [];
  for (const object of objects) {
    offsets.push(Buffer.byteLength(chunks.join(''), 'utf8'));
    chunks.push(object);
  }

  const xrefOffset = Buffer.byteLength(chunks.join(''), 'utf8');
  chunks.push([
    'xref',
    `0 ${objects.length + 1}`,
    '0000000000 65535 f ',
    ...offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n `),
    'trailer',
    `<< /Size ${objects.length + 1} /Root 1 0 R >>`,
    'startxref',
    String(xrefOffset),
    '%%EOF',
  ].join('\n'));

  return Buffer.from(chunks.join(''), 'utf8');
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const session = await getBrowserStreamSession(request);
    const order = await getOrderForAccess(id, {
      orderAccessToken: request.nextUrl.searchParams.get('orderAccessToken'),
      stripeCheckoutSessionId: request.nextUrl.searchParams.get('stripeCheckoutSessionId'),
      session,
    });
    if (!order) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Order invoice not found' } },
        { status: 404 },
      );
    }
    const invoice = await buildOrderInvoice(order.id);
    const pdf = buildInvoicePdf(invoice);

    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="${invoice.invoiceNumber}.pdf"`,
        'Cache-Control': 'private, no-store',
      },
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}
