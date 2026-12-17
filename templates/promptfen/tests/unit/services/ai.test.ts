import { beforeEach, describe, expect, it, vi } from 'vitest';
import { eq } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';

const sendEmailMock = vi.hoisted(() => vi.fn());

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const schemaMod = await import('@/lib/db/schema');

  const client = new PGlite();
  const testDb = drizzle(client, { schema: schemaMod });
  await migrate(testDb, { migrationsFolder: './src/lib/db/migrations' });

  return { db: testDb };
});

vi.mock('@/lib/email', async () => {
  const actual = await vi.importActual<typeof import('@/lib/email')>('@/lib/email');
  return {
    ...actual,
    sendEmail: sendEmailMock,
  };
});

import { db } from '@/lib/db';

const baseDate = new Date();
const now = new Date(Date.UTC(
  baseDate.getUTCFullYear(),
  baseDate.getUTCMonth(),
  12,
  10,
)).toISOString();

async function seedUser() {
  await db.insert(schema.users).values({
    id: 'user-1',
    email: 'ai@example.com',
    emailVerified: true,
    passwordHash: 'hash',
    name: 'AI User',
    role: 'user',
    createdAt: now,
    updatedAt: now,
  });
}

async function seedConversation() {
  await db.insert(schema.aiConversations).values({
    id: 'conversation-1',
    userId: 'user-1',
    title: 'Launch plan',
    provider: 'demo',
    model: 'demo-promptfen',
    systemPrompt: 'Be useful.',
    maxTokens: 4000,
    pinned: false,
    createdAt: now,
    updatedAt: now,
  });
}

describe('ai service', () => {
  beforeEach(async () => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    sendEmailMock.mockReset();
    await db.delete(schema.notifications);
    await db.delete(schema.notificationPreferences);
    await db.delete(schema.aiUsageEvents);
    await db.delete(schema.aiMessages);
    await db.delete(schema.aiPromptTemplates);
    await db.delete(schema.aiConversations);
    await db.delete(schema.users);
    await seedUser();
    await seedConversation();
  });

  it('rejects a new message when the user is over the configured token limit', async () => {
    vi.stubEnv('AI_MONTHLY_TOKEN_LIMIT', '10');
    const { sendAiMessage } = await import('@/services/ai.service');

    await db.insert(schema.aiUsageEvents).values({
      id: 'usage-1',
      userId: 'user-1',
      conversationId: 'conversation-1',
      provider: 'demo',
      model: 'demo-promptfen',
      inputTokens: 8,
      outputTokens: 4,
      costUsdMicros: 0,
      createdAt: now,
    });

    await expect(sendAiMessage('user-1', 'conversation-1', 'Please plan the launch'))
      .rejects.toMatchObject({ code: 'AI_USAGE_LIMIT_EXCEEDED', statusCode: 402 });
  });

  it('edits a user message and removes stale downstream assistant output', async () => {
    const { editAiMessage } = await import('@/services/ai.service');

    await db.insert(schema.aiMessages).values([
      {
        id: 'user-message-1',
        conversationId: 'conversation-1',
        userId: 'user-1',
        role: 'user',
        content: 'Old prompt',
        inputTokens: 3,
        outputTokens: 0,
        costUsdMicros: 0,
        createdAt: '2026-05-12T10:00:01.000Z',
        updatedAt: '2026-05-12T10:00:01.000Z',
      },
      {
        id: 'assistant-message-1',
        conversationId: 'conversation-1',
        userId: 'user-1',
        role: 'assistant',
        content: 'Stale answer',
        inputTokens: 3,
        outputTokens: 5,
        costUsdMicros: 0,
        createdAt: '2026-05-12T10:00:02.000Z',
        updatedAt: '2026-05-12T10:00:02.000Z',
      },
    ]);

    const updated = await editAiMessage('user-1', 'conversation-1', 'user-message-1', 'New prompt');
    const messages = await db.select().from(schema.aiMessages)
      .where(eq(schema.aiMessages.conversationId, 'conversation-1'))
      .orderBy(schema.aiMessages.createdAt);

    expect(updated.content).toBe('New prompt');
    expect(messages.map((message) => message.id)).toEqual(['user-message-1']);
  });

  it('regenerates the latest assistant response without duplicating the user message', async () => {
    const { regenerateAiResponse } = await import('@/services/ai.service');

    await db.insert(schema.aiMessages).values([
      {
        id: 'user-message-1',
        conversationId: 'conversation-1',
        userId: 'user-1',
        role: 'user',
        content: 'Draft a launch checklist',
        inputTokens: 6,
        outputTokens: 0,
        costUsdMicros: 0,
        createdAt: '2026-05-12T10:00:01.000Z',
        updatedAt: '2026-05-12T10:00:01.000Z',
      },
      {
        id: 'assistant-message-1',
        conversationId: 'conversation-1',
        userId: 'user-1',
        role: 'assistant',
        content: 'Old answer',
        inputTokens: 6,
        outputTokens: 4,
        costUsdMicros: 0,
        createdAt: '2026-05-12T10:00:02.000Z',
        updatedAt: '2026-05-12T10:00:02.000Z',
      },
    ]);

    const result = await regenerateAiResponse('user-1', 'conversation-1');
    const messages = await db.select().from(schema.aiMessages)
      .where(eq(schema.aiMessages.conversationId, 'conversation-1'))
      .orderBy(schema.aiMessages.createdAt);

    expect(result.assistantMessage.role).toBe('assistant');
    expect(messages.filter((message) => message.role === 'user')).toHaveLength(1);
    expect(messages.filter((message) => message.role === 'assistant')).toHaveLength(1);
    expect(messages.some((message) => message.id === 'assistant-message-1')).toBe(false);
  });

  it('rejects unknown models when creating a conversation', async () => {
    const { createConversation } = await import('@/services/ai.service');

    await expect(createConversation('user-1', {
      provider: 'openai',
      model: 'gpt-5-preview',
    })).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
      details: [{ field: 'model', message: 'Model is not available for the selected provider' }],
    });
  });

  it('rejects provider/model mismatches when creating a conversation', async () => {
    const { createConversation } = await import('@/services/ai.service');

    await expect(createConversation('user-1', {
      provider: 'anthropic',
      model: 'gpt-6.2-sol',
    })).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
      details: [{ field: 'model', message: 'Model is not available for the selected provider' }],
    });
  });

  it('rejects unavailable models when updating a conversation', async () => {
    const { updateConversation } = await import('@/services/ai.service');

    await expect(updateConversation('user-1', 'conversation-1', {
      provider: 'openai',
      model: 'claude-haiku-5-5',
    })).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
      details: [{ field: 'model', message: 'Model is not available for the selected provider' }],
    });
  });

  it('allows non-model edits on conversations with legacy model values', async () => {
    const { updateConversation } = await import('@/services/ai.service');
    await db.update(schema.aiConversations)
      .set({ provider: 'openai', model: 'gpt-5-preview' })
      .where(eq(schema.aiConversations.id, 'conversation-1'));

    const updated = await updateConversation('user-1', 'conversation-1', {
      title: 'Updated title',
      pinned: true,
    });

    expect(updated?.title).toBe('Updated title');
    expect(updated?.model).toBe('gpt-5-preview');
    expect(updated?.pinned).toBe(true);
  });

  it('rejects unavailable stored models before running a provider request', async () => {
    vi.stubEnv('OPENAI_API_KEY', 'sk-test');
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const { sendAiMessage } = await import('@/services/ai.service');
    await db.update(schema.aiConversations)
      .set({ provider: 'openai', model: 'gpt-5-preview' })
      .where(eq(schema.aiConversations.id, 'conversation-1'));

    await expect(sendAiMessage('user-1', 'conversation-1', 'Draft a launch plan'))
      .rejects.toMatchObject({
        code: 'VALIDATION_ERROR',
        details: [{ field: 'model', message: 'Model is not available for the selected provider' }],
      });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  const mockProvider = async (provider: 'openai' | 'anthropic', model: string, response: Response) => {
    vi.stubEnv(provider === 'openai' ? 'OPENAI_API_KEY' : 'ANTHROPIC_API_KEY', 'sk-test');
    const fetchMock = vi.fn().mockResolvedValue(response);
    vi.stubGlobal('fetch', fetchMock);
    await db.update(schema.aiConversations)
      .set({ provider, model })
      .where(eq(schema.aiConversations.id, 'conversation-1'));
    return fetchMock;
  };

  it('reports a provider failure and keeps the message, without inventing a reply', async () => {
    await mockProvider('openai', 'gpt-6.2-sol', new Response('{}', { status: 500 }));
    const { sendAiMessage } = await import('@/services/ai.service');

    await expect(sendAiMessage('user-1', 'conversation-1', 'Draft a launch plan'))
      .rejects.toMatchObject({ code: 'AI_PROVIDER_ERROR', statusCode: 502 });

    const messages = await db.select().from(schema.aiMessages);
    expect(messages.map((message) => message.role)).toEqual(['user']);
    expect(await db.select().from(schema.aiUsageEvents)).toEqual([]);
  });

  it('sends Claude a request it accepts and records the real token counts', async () => {
    const fetchMock = await mockProvider('anthropic', 'claude-opus-5-5', Response.json({
      content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: 'Here is a plan.' }],
      stop_reason: 'end_turn',
      usage: { input_tokens: 1000, output_tokens: 500 },
    }));
    const { sendAiMessage } = await import('@/services/ai.service');

    const result = await sendAiMessage('user-1', 'conversation-1', 'Draft a launch plan');

    const body = JSON.parse((fetchMock.mock.calls[0]?.[1] as RequestInit).body as string);
    expect(body).toMatchObject({ model: 'claude-opus-5-5', system: 'Be useful.', max_tokens: 4000 });
    expect(body).not.toHaveProperty('temperature');
    expect(body).not.toHaveProperty('top_p');
    expect(result.assistantMessage.content).toBe('Here is a plan.');
    // 1,000 tokens at $4 and 500 at $20 per million is $0.014.
    expect(result.usage).toMatchObject({ inputTokens: 1000, outputTokens: 500, costUsdMicros: 14000, providerUsed: 'anthropic' });
  });

  it('reads replies from the OpenAI Responses API', async () => {
    const fetchMock = await mockProvider('openai', 'gpt-6.2-sol', Response.json({
      output: [{ type: 'reasoning' }, { type: 'message', content: [{ type: 'output_text', text: 'Done.' }] }],
      usage: { input_tokens: 100, output_tokens: 10 },
    }));
    const { sendAiMessage } = await import('@/services/ai.service');

    const result = await sendAiMessage('user-1', 'conversation-1', 'Draft a launch plan');

    expect(fetchMock).toHaveBeenCalledWith('https://api.openai.com/v1/responses', expect.any(Object));
    expect(result.assistantMessage.content).toBe('Done.');
    expect(result.usage.costUsdMicros).toBe(300);
  });

  it('says so when a provider declines to answer', async () => {
    await mockProvider('anthropic', 'claude-sonnet-5-5', Response.json({ content: [], stop_reason: 'refusal' }));
    const { sendAiMessage } = await import('@/services/ai.service');

    await expect(sendAiMessage('user-1', 'conversation-1', 'Something'))
      .rejects.toMatchObject({ code: 'AI_REQUEST_DECLINED', statusCode: 422 });
  });

  it('keeps usage records when a reply is replaced, so the monthly limit still counts them', async () => {
    const { regenerateAiResponse, sendAiMessage } = await import('@/services/ai.service');

    await sendAiMessage('user-1', 'conversation-1', 'Draft a launch plan');
    await regenerateAiResponse('user-1', 'conversation-1');

    expect(await db.select().from(schema.aiUsageEvents)).toHaveLength(2);
    expect(await db.select().from(schema.aiMessages)).toHaveLength(2);
  });

  it('reports provider health separately from model catalogue data', async () => {
    vi.stubEnv('OPENAI_API_KEY', 'sk-test');
    const { getProviderHealth } = await import('@/services/ai.service');

    const health = getProviderHealth();
    expect(health).toEqual(expect.arrayContaining([
      expect.objectContaining({ provider: 'demo', status: 'ready' }),
      expect.objectContaining({ provider: 'openai', status: 'ready' }),
      expect.objectContaining({ provider: 'anthropic', status: 'not_configured' }),
    ]));
  });

  it('keeps usage limit status in the usage summary', async () => {
    vi.stubEnv('AI_MONTHLY_TOKEN_LIMIT', '20');
    const { getUsageSummary } = await import('@/services/ai.service');

    await db.insert(schema.aiUsageEvents).values({
      id: 'usage-1',
      userId: 'user-1',
      conversationId: 'conversation-1',
      provider: 'demo',
      model: 'demo-promptfen',
      inputTokens: 7,
      outputTokens: 3,
      costUsdMicros: 0,
      createdAt: now,
    });

    const summary = await getUsageSummary('user-1');
    expect(summary.limits).toEqual({
      monthlyTokenLimit: 20,
      usedTokens: 10,
      remainingTokens: 10,
      percentUsed: 50,
    });
  });

  it('sends one usage-alert email when the user crosses the AI usage threshold', async () => {
    vi.stubEnv('AI_MONTHLY_TOKEN_LIMIT', '150');
    const { sendAiMessage } = await import('@/services/ai.service');

    await db.insert(schema.aiUsageEvents).values({
      id: 'usage-1',
      userId: 'user-1',
      conversationId: 'conversation-1',
      provider: 'demo',
      model: 'demo-promptfen',
      inputTokens: 115,
      outputTokens: 0,
      costUsdMicros: 0,
      createdAt: now,
    });

    await sendAiMessage('user-1', 'conversation-1', 'Short prompt');

    const alertNotifications = await db
      .select()
      .from(schema.notifications)
      .where(eq(schema.notifications.type, 'ai_usage'));

    expect(sendEmailMock).toHaveBeenCalledTimes(1);
    expect(sendEmailMock).toHaveBeenCalledWith(expect.objectContaining({
      to: 'ai@example.com',
      subject: expect.stringContaining('AI usage'),
    }));
    expect(alertNotifications).toHaveLength(1);
    expect(alertNotifications[0]?.title).toContain('AI usage');
  });
});
