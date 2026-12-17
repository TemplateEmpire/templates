import { and, desc, eq, gte, ilike, inArray, isNull, or } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { db } from '@/lib/db';
import {
  aiConversations,
  aiMessages,
  aiPromptTemplates,
  aiUsageEvents,
  notificationPreferences,
  notifications,
  users,
} from '@/lib/db/schema';
import { aiUsageAlertEmail, sendEmail } from '@/lib/email';
import { NotFoundError, PaymentRequiredError, ValidationError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import {
  callAnthropic,
  callOpenAi,
  costInMicros,
  DEMO_MODEL,
  isProviderConfigured,
  MODEL_CATALOGUE,
  providerName,
  sampleReply,
  type AiProvider,
} from '@/services/ai-providers';
import { createNotification } from '@/services/notification.service';

export type { AiProvider };

export interface AiModelOption {
  provider: AiProvider;
  model: string;
  label: string;
  configured: boolean;
}

export interface ProviderHealth {
  provider: AiProvider;
  status: 'ready' | 'not_configured';
  configured: boolean;
  models: number;
  message: string;
}

export interface ConversationSettings {
  provider: AiProvider;
  model: string;
  systemPrompt: string;
  maxTokens: number;
}

interface AiGenerationResult {
  content: string;
  providerUsed: AiProvider;
  modelUsed: string;
  inputTokens: number;
  outputTokens: number;
  /** Set when a sample reply stood in for a provider that has no key. */
  fallbackReason: string | null;
}

const DEFAULT_SYSTEM_PROMPT =
  'You are a helpful assistant. Be concise, say what you are assuming, and finish with practical next steps.';

const DEFAULT_MAX_TOKENS = 4_000;
const DEFAULT_MONTHLY_TOKEN_LIMIT = 100_000;
const USAGE_ALERT_THRESHOLD_PERCENT = 80;
const AI_USAGE_NOTIFICATION_TYPE = 'ai_usage';

const BUILT_IN_PROMPTS = [
  {
    id: 'builtin-product-brief',
    title: 'Product brief',
    description: 'Turn rough notes into a structured product brief.',
    prompt: 'Convert these notes into a product brief with goals, users, scope, risks, and next actions:\n\n',
    category: 'Planning',
    builtIn: true,
    createdAt: new Date(0).toISOString(),
    updatedAt: new Date(0).toISOString(),
  },
  {
    id: 'builtin-code-review',
    title: 'Code review',
    description: 'Find mistakes and missing tests in a change.',
    prompt: 'Review this change critically. Start with the most serious problems, then list missing tests:\n\n',
    category: 'Engineering',
    builtIn: true,
    createdAt: new Date(0).toISOString(),
    updatedAt: new Date(0).toISOString(),
  },
  {
    id: 'builtin-support-reply',
    title: 'Support reply',
    description: 'Draft a calm, specific customer support response.',
    prompt: 'Draft a support reply that acknowledges the issue, explains the fix path, and sets expectations:\n\n',
    category: 'Operations',
    builtIn: true,
    createdAt: new Date(0).toISOString(),
    updatedAt: new Date(0).toISOString(),
  },
];

export function getAiModels(): AiModelOption[] {
  return MODEL_CATALOGUE.map(({ provider, model, label }) => ({
    provider,
    model,
    label,
    configured: isProviderConfigured(provider),
  }));
}

export function getProviderHealth(): ProviderHealth[] {
  return (['demo', 'openai', 'anthropic'] as AiProvider[]).map((provider) => {
    const models = getAiModels().filter((model) => model.provider === provider);
    const configured = isProviderConfigured(provider);
    return {
      provider,
      configured,
      status: configured ? 'ready' : 'not_configured',
      models: models.length,
      message: provider === 'demo'
        ? 'Always available, so you can try the app without a key.'
        : configured
          ? `Your ${providerName(provider)} key is set.`
          : `No ${providerName(provider)} key yet, so its models give sample replies.`,
    };
  });
}

export function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.trim().length / 4));
}

export async function listConversations(userId: string, search?: string) {
  const filter = search?.trim()
    ? and(eq(aiConversations.userId, userId), ilike(aiConversations.title, `%${search.trim()}%`))
    : eq(aiConversations.userId, userId);

  return db
    .select()
    .from(aiConversations)
    .where(filter)
    .orderBy(desc(aiConversations.pinned), desc(aiConversations.updatedAt))
    .limit(50);
}

export async function createConversation(userId: string, input: Partial<ConversationSettings> & { title?: string }) {
  const now = new Date().toISOString();
  const provider = normaliseProvider(input.provider);
  const model = validateModelForProvider(provider, input.model?.trim() || defaultModel(provider));

  const [conversation] = await db
    .insert(aiConversations)
    .values({
      id: uuidv4(),
      userId,
      title: input.title?.trim() || 'New conversation',
      provider,
      model,
      systemPrompt: input.systemPrompt?.trim() || DEFAULT_SYSTEM_PROMPT,
      maxTokens: input.maxTokens ?? DEFAULT_MAX_TOKENS,
      pinned: false,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  return conversation;
}

export async function getConversation(userId: string, conversationId: string) {
  const [conversation] = await db
    .select()
    .from(aiConversations)
    .where(and(eq(aiConversations.id, conversationId), eq(aiConversations.userId, userId)))
    .limit(1);

  if (!conversation) {
    throw new NotFoundError('Conversation', conversationId);
  }

  const messages = await db
    .select()
    .from(aiMessages)
    .where(and(eq(aiMessages.conversationId, conversationId), eq(aiMessages.userId, userId)))
    .orderBy(aiMessages.createdAt);

  return { conversation, messages };
}

export async function updateConversation(
  userId: string,
  conversationId: string,
  input: Partial<ConversationSettings> & { title?: string; pinned?: boolean },
) {
  const { conversation: existing } = await getConversation(userId, conversationId);
  const provider = input.provider ? normaliseProvider(input.provider) : normaliseProvider(existing.provider);
  const model = input.model?.trim() ?? (input.provider ? defaultModel(provider) : existing.model);
  if (input.provider || input.model !== undefined) {
    validateModelForProvider(provider, model);
  }

  const [conversation] = await db
    .update(aiConversations)
    .set({
      title: input.title?.trim(),
      provider: input.provider ? provider : undefined,
      model: input.model !== undefined || input.provider ? model : undefined,
      systemPrompt: input.systemPrompt?.trim(),
      maxTokens: input.maxTokens,
      pinned: input.pinned,
      updatedAt: new Date().toISOString(),
    })
    .where(and(eq(aiConversations.id, conversationId), eq(aiConversations.userId, userId)))
    .returning();

  return conversation;
}

export async function deleteConversation(userId: string, conversationId: string): Promise<void> {
  await db
    .delete(aiConversations)
    .where(and(eq(aiConversations.id, conversationId), eq(aiConversations.userId, userId)));
}

export async function sendAiMessage(userId: string, conversationId: string, content: string) {
  const trimmed = content.trim();
  if (!trimmed) {
    throw new ValidationError([{ field: 'content', message: 'Message is required' }]);
  }

  const { conversation, messages } = await getConversation(userId, conversationId);
  validateModelForProvider(normaliseProvider(conversation.provider), conversation.model);
  const now = new Date().toISOString();
  const estimatedInput = estimateTokens(`${conversation.systemPrompt}\n${messages.map((m) => m.content).join('\n')}\n${trimmed}`);
  await assertWithinUsageLimit(userId, estimatedInput);

  const [userMessage] = await db
    .insert(aiMessages)
    .values({
      id: uuidv4(),
      conversationId,
      userId,
      role: 'user',
      content: trimmed,
      provider: conversation.provider,
      model: conversation.model,
      inputTokens: 0,
      outputTokens: 0,
      costUsdMicros: 0,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  if (!userMessage) {
    throw new Error('AI user message insert failed');
  }

  const generation = await generateAssistantResponse(conversation, [...messages, userMessage], trimmed);
  const { inputTokens, outputTokens } = generation;
  const costUsdMicros = costInMicros(generation.modelUsed, inputTokens, outputTokens);

  const [assistantMessage] = await db
    .insert(aiMessages)
    .values({
      id: uuidv4(),
      conversationId,
      userId,
      role: 'assistant',
      content: generation.content,
      provider: generation.providerUsed,
      model: generation.modelUsed,
      inputTokens,
      outputTokens,
      costUsdMicros,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
    .returning();

  if (!assistantMessage) {
    throw new Error('AI assistant message insert failed');
  }

  await db.insert(aiUsageEvents).values({
    id: uuidv4(),
    userId,
    conversationId,
    messageId: assistantMessage.id,
    provider: generation.providerUsed,
    model: generation.modelUsed,
    inputTokens,
    outputTokens,
    costUsdMicros,
    createdAt: new Date().toISOString(),
  });

  await maybeSendUsageAlert(userId);

  const shouldRename = messages.length === 0 && conversation.title === 'New conversation';
  await db
    .update(aiConversations)
    .set({
      title: shouldRename ? makeTitle(trimmed) : conversation.title,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(aiConversations.id, conversationId));

  return {
    userMessage,
    assistantMessage,
    usage: {
      inputTokens,
      outputTokens,
      costUsdMicros,
      providerUsed: generation.providerUsed,
      modelUsed: generation.modelUsed,
      fallbackReason: generation.fallbackReason,
    },
  };
}

export async function editAiMessage(userId: string, conversationId: string, messageId: string, content: string) {
  const trimmed = content.trim();
  if (!trimmed) {
    throw new ValidationError([{ field: 'content', message: 'Message is required' }]);
  }

  const { messages } = await getConversation(userId, conversationId);
  const message = messages.find((item) => item.id === messageId);
  if (!message) {
    throw new NotFoundError('Message', messageId);
  }
  if (message.role !== 'user') {
    throw new ValidationError([{ field: 'messageId', message: 'Only user messages can be edited' }]);
  }

  const editedAt = new Date(message.createdAt).getTime();
  const staleMessageIds = messages
    .filter((item) => item.id !== messageId && new Date(item.createdAt).getTime() > editedAt)
    .map((item) => item.id);
  const now = new Date().toISOString();

  await db.transaction(async (tx) => {
    if (staleMessageIds.length > 0) {
      await tx.delete(aiMessages).where(inArray(aiMessages.id, staleMessageIds));
    }
    await tx.update(aiMessages)
      .set({
        content: trimmed,
        updatedAt: now,
      })
      .where(and(eq(aiMessages.id, messageId), eq(aiMessages.userId, userId), eq(aiMessages.conversationId, conversationId)));
    await tx.update(aiConversations)
      .set({ updatedAt: now })
      .where(and(eq(aiConversations.id, conversationId), eq(aiConversations.userId, userId)));
  });

  const [updated] = await db.select().from(aiMessages)
    .where(and(eq(aiMessages.id, messageId), eq(aiMessages.userId, userId), eq(aiMessages.conversationId, conversationId)))
    .limit(1);
  if (!updated) throw new NotFoundError('Message', messageId);
  return updated;
}

export async function regenerateAiResponse(userId: string, conversationId: string) {
  const { conversation, messages } = await getConversation(userId, conversationId);
  validateModelForProvider(normaliseProvider(conversation.provider), conversation.model);
  const lastUserMessage = [...messages].reverse().find((message) => message.role === 'user');
  if (!lastUserMessage) {
    throw new ValidationError([{ field: 'conversationId', message: 'No user message is available to regenerate from' }]);
  }

  const lastUserAt = new Date(lastUserMessage.createdAt).getTime();
  const contextMessages = messages.filter((message) => new Date(message.createdAt).getTime() <= lastUserAt);
  const staleMessageIds = messages
    .filter((message) => new Date(message.createdAt).getTime() > lastUserAt)
    .map((message) => message.id);
  const estimatedInput = estimateTokens(`${conversation.systemPrompt}\n${contextMessages.map((m) => m.content).join('\n')}`);
  await assertWithinUsageLimit(userId, estimatedInput);

  const generation = await generateAssistantResponse(conversation, contextMessages, lastUserMessage.content);
  const { inputTokens, outputTokens } = generation;
  const costUsdMicros = costInMicros(generation.modelUsed, inputTokens, outputTokens);
  const now = new Date().toISOString();

  // The old reply goes only once there is a new one to take its place. Its usage
  // record stays, because those tokens were still paid for.
  if (staleMessageIds.length > 0) {
    await db.delete(aiMessages).where(inArray(aiMessages.id, staleMessageIds));
  }

  const [assistantMessage] = await db.insert(aiMessages).values({
    id: uuidv4(),
    conversationId,
    userId,
    role: 'assistant',
    content: generation.content,
    provider: generation.providerUsed,
    model: generation.modelUsed,
    inputTokens,
    outputTokens,
    costUsdMicros,
    createdAt: now,
    updatedAt: now,
  }).returning();

  if (!assistantMessage) {
    throw new Error('AI assistant message insert failed');
  }

  await db.insert(aiUsageEvents).values({
    id: uuidv4(),
    userId,
    conversationId,
    messageId: assistantMessage.id,
    provider: generation.providerUsed,
    model: generation.modelUsed,
    inputTokens,
    outputTokens,
    costUsdMicros,
    createdAt: now,
  });

  await maybeSendUsageAlert(userId);

  await db.update(aiConversations)
    .set({ updatedAt: now })
    .where(and(eq(aiConversations.id, conversationId), eq(aiConversations.userId, userId)));

  return {
    assistantMessage,
    usage: {
      inputTokens,
      outputTokens,
      costUsdMicros,
      providerUsed: generation.providerUsed,
      modelUsed: generation.modelUsed,
      fallbackReason: generation.fallbackReason,
    },
  };
}

export async function listPromptTemplates(userId: string) {
  const custom = await db
    .select()
    .from(aiPromptTemplates)
    .where(or(eq(aiPromptTemplates.userId, userId), isNull(aiPromptTemplates.userId)))
    .orderBy(aiPromptTemplates.category, aiPromptTemplates.title);

  return [...BUILT_IN_PROMPTS, ...custom];
}

export async function createPromptTemplate(
  userId: string,
  input: { title: string; description: string; prompt: string; category: string },
) {
  const now = new Date().toISOString();
  const [prompt] = await db
    .insert(aiPromptTemplates)
    .values({
      id: uuidv4(),
      userId,
      title: input.title.trim(),
      description: input.description.trim(),
      prompt: input.prompt.trim(),
      category: input.category.trim(),
      builtIn: false,
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  return prompt;
}

export async function updatePromptTemplate(
  userId: string,
  promptId: string,
  input: Partial<{ title: string; description: string; prompt: string; category: string }>,
) {
  const [prompt] = await db
    .update(aiPromptTemplates)
    .set({
      title: input.title?.trim(),
      description: input.description?.trim(),
      prompt: input.prompt?.trim(),
      category: input.category?.trim(),
      updatedAt: new Date().toISOString(),
    })
    .where(and(eq(aiPromptTemplates.id, promptId), eq(aiPromptTemplates.userId, userId), eq(aiPromptTemplates.builtIn, false)))
    .returning();

  if (!prompt) {
    throw new NotFoundError('Prompt', promptId);
  }
  return prompt;
}

export async function deletePromptTemplate(userId: string, promptId: string): Promise<void> {
  await db
    .delete(aiPromptTemplates)
    .where(and(eq(aiPromptTemplates.id, promptId), eq(aiPromptTemplates.userId, userId), eq(aiPromptTemplates.builtIn, false)));
}

export async function getUsageSummary(userId: string) {
  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
  const [events, recent] = await Promise.all([
    db
      .select()
      .from(aiUsageEvents)
      .where(and(eq(aiUsageEvents.userId, userId), gte(aiUsageEvents.createdAt, monthStart)))
      .orderBy(desc(aiUsageEvents.createdAt)),
    db
      .select()
      .from(aiUsageEvents)
      .where(eq(aiUsageEvents.userId, userId))
      .orderBy(desc(aiUsageEvents.createdAt))
      .limit(20),
  ]);

  const totals = events.reduce(
    (acc, event) => {
      acc.inputTokens += event.inputTokens;
      acc.outputTokens += event.outputTokens;
      acc.costUsdMicros += event.costUsdMicros;
      acc.requests += 1;
      acc.byProvider[event.provider] = (acc.byProvider[event.provider] ?? 0) + 1;
      return acc;
    },
    { inputTokens: 0, outputTokens: 0, costUsdMicros: 0, requests: 0, byProvider: {} as Record<string, number> },
  );

  return {
    ...totals,
    costUsd: totals.costUsdMicros / 1_000_000,
    limits: usageLimitFromTotal(totals.inputTokens + totals.outputTokens),
    recent,
  };
}

export async function exportConversation(userId: string, conversationId: string, format: 'json' | 'markdown' | 'text') {
  const { conversation, messages } = await getConversation(userId, conversationId);
  if (format === 'json') {
    return JSON.stringify({ conversation, messages }, null, 2);
  }

  const body = messages
    .map((message) => {
      const role = message.role === 'assistant' ? 'Assistant' : 'You';
      return format === 'markdown' ? `## ${role}\n\n${message.content}` : `${role}:\n${message.content}`;
    })
    .join(format === 'markdown' ? '\n\n' : '\n\n---\n\n');

  return format === 'markdown' ? `# ${conversation.title}\n\n${body}\n` : `${conversation.title}\n\n${body}\n`;
}

function normaliseProvider(provider?: string): AiProvider {
  if (provider === 'openai' || provider === 'anthropic' || provider === 'demo') {
    return provider;
  }
  return 'demo';
}

function defaultModel(provider: AiProvider): string {
  return MODEL_CATALOGUE.find((option) => option.provider === provider)?.model ?? DEMO_MODEL;
}

function validateModelForProvider(provider: AiProvider, model: string): string {
  const allowed = MODEL_CATALOGUE.some((option) => option.provider === provider && option.model === model);
  if (!allowed) {
    throw new ValidationError([{ field: 'model', message: 'Model is not available for the selected provider' }]);
  }
  return model;
}

async function generateAssistantResponse(
  conversation: typeof aiConversations.$inferSelect,
  messages: Array<typeof aiMessages.$inferSelect>,
  input: string,
): Promise<AiGenerationResult> {
  const provider = normaliseProvider(conversation.provider);

  if (provider === 'demo' || !isProviderConfigured(provider)) {
    const content = sampleReply(input);
    return {
      content,
      providerUsed: 'demo',
      modelUsed: DEMO_MODEL,
      inputTokens: estimateTokens(input),
      outputTokens: estimateTokens(content),
      fallbackReason: provider === 'demo' ? null : 'provider_not_configured',
    };
  }

  const call = provider === 'openai' ? callOpenAi : callAnthropic;
  const result = await call({
    model: conversation.model,
    systemPrompt: conversation.systemPrompt,
    maxTokens: conversation.maxTokens,
    turns: messages.flatMap((message) =>
      message.role === 'user' || message.role === 'assistant'
        ? [{ role: message.role, content: message.content }]
        : [],
    ),
  });
  return { ...result, providerUsed: provider, modelUsed: conversation.model, fallbackReason: null };
}

function monthlyTokenLimit(): number {
  const configured = Number(process.env.AI_MONTHLY_TOKEN_LIMIT);
  if (Number.isFinite(configured) && configured > 0) {
    return Math.floor(configured);
  }
  return DEFAULT_MONTHLY_TOKEN_LIMIT;
}

function usageLimitFromTotal(usedTokens: number) {
  const limit = monthlyTokenLimit();
  return {
    monthlyTokenLimit: limit,
    usedTokens,
    remainingTokens: Math.max(0, limit - usedTokens),
    percentUsed: Math.min(100, Math.round((usedTokens / limit) * 100)),
  };
}

async function assertWithinUsageLimit(userId: string, projectedInputTokens: number): Promise<void> {
  const summary = await getUsageSummary(userId);
  const nextUsedTokens = summary.limits.usedTokens + projectedInputTokens;
  if (nextUsedTokens > summary.limits.monthlyTokenLimit) {
    throw new PaymentRequiredError(
      'AI_USAGE_LIMIT_EXCEEDED',
      `AI token limit exceeded. ${summary.limits.remainingTokens} tokens remain this month.`,
    );
  }
}

async function maybeSendUsageAlert(userId: string): Promise<void> {
  const summary = await getUsageSummary(userId);
  if (summary.limits.percentUsed < USAGE_ALERT_THRESHOLD_PERCENT) {
    return;
  }

  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
  const existingAlert = await db
    .select({ id: notifications.id })
    .from(notifications)
    .where(and(
      eq(notifications.userId, userId),
      eq(notifications.type, AI_USAGE_NOTIFICATION_TYPE),
      gte(notifications.createdAt, monthStart),
    ))
    .limit(1);
  if (existingAlert.length > 0) {
    return;
  }

  const [user] = await db
    .select({ email: users.email, name: users.name })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!user) {
    return;
  }

  const title = `AI usage at ${summary.limits.percentUsed}%`;
  const body =
    `${summary.limits.usedTokens.toLocaleString()} of ` +
    `${summary.limits.monthlyTokenLimit.toLocaleString()} monthly tokens used.`;
  await createNotification(userId, AI_USAGE_NOTIFICATION_TYPE, title, body, '/usage');

  const [preference] = await db
    .select({ emailEnabled: notificationPreferences.emailEnabled })
    .from(notificationPreferences)
    .where(and(
      eq(notificationPreferences.userId, userId),
      eq(notificationPreferences.notificationType, AI_USAGE_NOTIFICATION_TYPE),
    ))
    .limit(1);
  if (preference?.emailEnabled === false) {
    return;
  }

  try {
    await sendEmail({
      to: user.email,
      ...aiUsageAlertEmail(
        user.name ?? 'there',
        summary.limits.percentUsed,
        summary.limits.usedTokens,
        summary.limits.monthlyTokenLimit,
      ),
    });
  } catch (error) {
    logger.error({ err: error, userId }, 'Failed to send AI usage alert email');
  }
}

function makeTitle(content: string): string {
  const title = content.replace(/\s+/g, ' ').trim().slice(0, 64);
  return title || 'New conversation';
}
