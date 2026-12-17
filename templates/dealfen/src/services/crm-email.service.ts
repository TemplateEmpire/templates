import { and, desc, eq, isNull } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';

import { db } from '@/lib/db';
import {
  crmActivities,
  crmCompanies,
  crmContacts,
  crmDeals,
  crmEmailEvents,
  crmEmailTemplates,
} from '@/lib/db/schema';
import { buildEmailHtml, sendEmail } from '@/lib/email';
import { NotFoundError } from '@/lib/errors';

export interface EmailTemplateInput {
  title: string;
  subject: string;
  body: string;
}

export interface SendTemplateInput {
  templateId: string;
  contactId: string;
  dealId?: string | null;
}

const templateVariablePattern = /{{\s*(firstName|lastName|company|dealTitle|dealValue)\s*}}/g;

export async function listCrmEmailTemplates(userId: string) {
  const [templates, events] = await Promise.all([
    db.select().from(crmEmailTemplates)
      .where(eq(crmEmailTemplates.userId, userId))
      .orderBy(desc(crmEmailTemplates.updatedAt)),
    db.select().from(crmEmailEvents)
      .where(eq(crmEmailEvents.userId, userId))
      .orderBy(desc(crmEmailEvents.sentAt))
      .limit(25),
  ]);

  return { templates, events };
}

export async function createCrmEmailTemplate(userId: string, input: EmailTemplateInput) {
  const now = new Date().toISOString();
  const [template] = await db.insert(crmEmailTemplates).values({
    id: uuidv4(),
    userId,
    title: input.title.trim(),
    subject: input.subject.trim(),
    body: input.body.trim(),
    createdAt: now,
    updatedAt: now,
  }).returning();
  return template;
}

export async function updateCrmEmailTemplate(userId: string, templateId: string, input: Partial<EmailTemplateInput>) {
  const [template] = await db.update(crmEmailTemplates)
    .set({
      title: input.title?.trim(),
      subject: input.subject?.trim(),
      body: input.body?.trim(),
      updatedAt: new Date().toISOString(),
    })
    .where(and(eq(crmEmailTemplates.id, templateId), eq(crmEmailTemplates.userId, userId)))
    .returning();
  if (!template) throw new NotFoundError('CRM email template', templateId);
  return template;
}

export async function deleteCrmEmailTemplate(userId: string, templateId: string) {
  const [template] = await db.delete(crmEmailTemplates)
    .where(and(eq(crmEmailTemplates.id, templateId), eq(crmEmailTemplates.userId, userId)))
    .returning({ id: crmEmailTemplates.id });
  if (!template) throw new NotFoundError('CRM email template', templateId);
  return { deleted: true };
}

export async function sendCrmTemplateEmail(userId: string, input: SendTemplateInput, origin: string) {
  const [template] = await db.select().from(crmEmailTemplates)
    .where(and(eq(crmEmailTemplates.id, input.templateId), eq(crmEmailTemplates.userId, userId)))
    .limit(1);
  if (!template) throw new NotFoundError('CRM email template', input.templateId);

  const [contact] = await db.select().from(crmContacts)
    .where(and(eq(crmContacts.id, input.contactId), eq(crmContacts.userId, userId)))
    .limit(1);
  if (!contact) throw new NotFoundError('CRM contact', input.contactId);

  const [company] = contact.companyId
    ? await db.select().from(crmCompanies)
      .where(and(eq(crmCompanies.id, contact.companyId), eq(crmCompanies.userId, userId)))
      .limit(1)
    : [null];

  const [deal] = input.dealId
    ? await db.select().from(crmDeals)
      .where(and(eq(crmDeals.id, input.dealId), eq(crmDeals.userId, userId)))
      .limit(1)
    : [null];
  if (input.dealId && !deal) throw new NotFoundError('CRM deal', input.dealId);

  const variables = {
    company: company?.name ?? 'your team',
    dealTitle: deal?.title ?? 'our conversation',
    dealValue: deal ? formatMoney(deal.valueCents) : '',
    firstName: contact.firstName,
    lastName: contact.lastName,
  };
  const subject = renderTemplate(template.subject, variables);
  const body = renderTemplate(template.body, variables);
  const eventId = uuidv4();
  const trackingUrl = `${origin}/api/crm/email/events/${eventId}/open`;
  const htmlBody = [
    ...body.split(/\n{2,}/).map((paragraph) => escapeHtml(paragraph).replaceAll('\n', '<br />')),
    `<img src="${escapeHtml(trackingUrl)}" alt="" width="1" height="1" style="display:none" />`,
  ];
  const email = buildEmailHtml({
    heading: subject,
    bodyHtmlParagraphs: htmlBody,
    textParagraphs: body.split(/\n{2,}/),
  });

  await sendEmail({ to: contact.email, subject, html: email.html, text: email.text });

  const now = new Date().toISOString();
  await db.transaction(async (tx) => {
    await tx.insert(crmEmailEvents).values({
      id: eventId,
      userId,
      contactId: contact.id,
      dealId: deal?.id ?? null,
      templateId: template.id,
      subject,
      status: 'sent',
      sentAt: now,
      openedAt: null,
    });
    await tx.insert(crmActivities).values({
      id: uuidv4(),
      userId,
      contactId: contact.id,
      companyId: company?.id ?? null,
      dealId: deal?.id ?? null,
      type: 'email',
      title: `Sent email: ${subject}`,
      notes: body,
      activityAt: now,
      durationMinutes: null,
      createdAt: now,
    });
  });

  return { id: eventId, contactId: contact.id, dealId: deal?.id ?? null, subject, status: 'sent', sentAt: now };
}

export async function markCrmEmailOpened(eventId: string) {
  const now = new Date().toISOString();
  await db.update(crmEmailEvents)
    .set({ openedAt: now, status: 'opened' })
    .where(and(eq(crmEmailEvents.id, eventId), isNull(crmEmailEvents.openedAt)));
}

function renderTemplate(template: string, variables: Record<string, string>) {
  return template.replace(templateVariablePattern, (_, key: keyof typeof variables) => variables[key] ?? '');
}

function formatMoney(cents: number) {
  return new Intl.NumberFormat('en-US', {
    currency: 'USD',
    maximumFractionDigits: 0,
    style: 'currency',
  }).format(cents / 100);
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
