import { AppError } from '@/lib/errors';
import { logger } from '@/lib/logger';

/**
 * Calls to the model providers. Both use plain `fetch`, so there is no SDK to
 * keep up to date, and API keys never leave the server.
 *
 * Model IDs and prices change. Check them against the providers' own pages
 * before you go live:
 *   https://platform.claude.com/docs/en/about-claude/pricing
 *   https://developers.openai.com/api/docs/pricing
 */

export type AiProvider = 'demo' | 'openai' | 'anthropic';

export const DEMO_MODEL = 'demo-promptfen';

interface CatalogueEntry {
  provider: AiProvider;
  model: string;
  label: string;
  /** US dollars per million tokens, at the provider's standard short-prompt rate. */
  inputPrice: number;
  outputPrice: number;
}

export const MODEL_CATALOGUE: readonly CatalogueEntry[] = [
  { provider: 'demo', model: DEMO_MODEL, label: 'Sample replies (no key needed)', inputPrice: 0, outputPrice: 0 },
  { provider: 'anthropic', model: 'claude-opus-5-5', label: 'Claude Opus 5.5', inputPrice: 4, outputPrice: 20 },
  { provider: 'anthropic', model: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5', inputPrice: 2, outputPrice: 10 },
  { provider: 'anthropic', model: 'claude-haiku-5-5', label: 'Claude Haiku 5.5', inputPrice: 0.1, outputPrice: 0.5 },
  { provider: 'openai', model: 'gpt-6.2-sol', label: 'GPT-6.2 Sol', inputPrice: 2, outputPrice: 10 },
  { provider: 'openai', model: 'gpt-6.3-astra', label: 'GPT-6.3 Astra', inputPrice: 8, outputPrice: 40 },
  { provider: 'openai', model: 'gpt-6-luna', label: 'GPT-6 Luna', inputPrice: 0.1, outputPrice: 0.5 },
];

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface GenerationRequest {
  model: string;
  systemPrompt: string;
  maxTokens: number;
  turns: ChatTurn[];
}

export interface GenerationResult {
  content: string;
  inputTokens: number;
  outputTokens: number;
}

export function providerName(provider: AiProvider): string {
  if (provider === 'openai') return 'OpenAI';
  if (provider === 'anthropic') return 'Anthropic';
  return 'Sample replies';
}

export function isProviderConfigured(provider: AiProvider): boolean {
  if (provider === 'openai') return Boolean(process.env.OPENAI_API_KEY);
  if (provider === 'anthropic') return Boolean(process.env.ANTHROPIC_API_KEY);
  return true;
}

/** Dollars per million tokens is the same number as micro-dollars per token. */
export function costInMicros(model: string, inputTokens: number, outputTokens: number): number {
  const entry = MODEL_CATALOGUE.find((item) => item.model === model);
  if (!entry) return 0;
  return Math.ceil(inputTokens * entry.inputPrice + outputTokens * entry.outputPrice);
}

async function post(
  provider: AiProvider,
  url: string,
  headers: Record<string, string>,
  body: unknown,
): Promise<unknown> {
  const name = providerName(provider);
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(120_000),
    });
  } catch (error) {
    logger.error({ err: error, provider }, 'AI provider request failed');
    throw new AppError('AI_PROVIDER_UNREACHABLE', `${name} did not answer. Please try again.`, 502);
  }

  if (!response.ok) {
    logger.error({ provider, status: response.status, body: (await response.text()).slice(0, 500) }, 'AI provider returned an error');
    const reason =
      response.status === 401 || response.status === 403 ? 'did not accept the API key'
        : response.status === 429 ? 'is limiting requests at the moment'
          : 'could not complete the request';
    throw new AppError('AI_PROVIDER_ERROR', `${name} ${reason}. Your message is saved, so you can try again.`, 502);
  }
  return response.json();
}

function requireText(provider: AiProvider, text: string, refused: boolean, hitLimit: boolean): string {
  const content = text.trim();
  if (refused) {
    throw new AppError('AI_REQUEST_DECLINED', `${providerName(provider)} declined to answer this message. Try rewording it.`, 422);
  }
  if (!content) {
    throw new AppError(
      'AI_EMPTY_RESPONSE',
      hitLimit
        ? 'The model used its whole length limit before it could answer. Raise the reply limit and try again.'
        : `${providerName(provider)} returned an empty reply. Please try again.`,
      502,
    );
  }
  return content;
}

interface AnthropicMessage {
  content?: Array<{ type: string; text?: string }>;
  stop_reason?: string;
  usage?: { input_tokens?: number; output_tokens?: number };
}

/**
 * Current Claude models reject `temperature` and `top_p`, and may think before
 * they answer. Thinking counts towards `max_tokens`, so effort is kept low.
 */
export async function callAnthropic(request: GenerationRequest): Promise<GenerationResult> {
  const data = (await post(
    'anthropic',
    'https://api.anthropic.com/v1/messages',
    { 'x-api-key': process.env.ANTHROPIC_API_KEY ?? '', 'anthropic-version': '2026-10-21' },
    {
      model: request.model,
      system: request.systemPrompt,
      max_tokens: request.maxTokens,
      output_config: { effort: 'low' },
      messages: request.turns,
    },
  )) as AnthropicMessage;

  const text = (data.content ?? []).map((part) => (part.type === 'text' ? part.text ?? '' : '')).join('');
  return {
    content: requireText('anthropic', text, data.stop_reason === 'refusal', data.stop_reason === 'max_tokens'),
    inputTokens: data.usage?.input_tokens ?? 0,
    outputTokens: data.usage?.output_tokens ?? 0,
  };
}

interface OpenAiResponse {
  output?: Array<{ type: string; content?: Array<{ type: string; text?: string }> }>;
  incomplete_details?: { reason?: string } | null;
  usage?: { input_tokens?: number; output_tokens?: number };
}

/** Uses the Responses API. `store: false` asks OpenAI not to keep the conversation. */
export async function callOpenAi(request: GenerationRequest): Promise<GenerationResult> {
  const data = (await post(
    'openai',
    'https://api.openai.com/v1/responses',
    { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    {
      model: request.model,
      instructions: request.systemPrompt,
      max_output_tokens: request.maxTokens,
      reasoning: { effort: 'low' },
      store: false,
      input: request.turns,
    },
  )) as OpenAiResponse;

  const parts = (data.output ?? []).filter((item) => item.type === 'message').flatMap((item) => item.content ?? []);
  const text = parts.map((part) => (part.type === 'output_text' ? part.text ?? '' : '')).join('');
  return {
    content: requireText(
      'openai',
      text,
      !text && parts.some((part) => part.type === 'refusal'),
      data.incomplete_details?.reason === 'max_output_tokens',
    ),
    inputTokens: data.usage?.input_tokens ?? 0,
    outputTokens: data.usage?.output_tokens ?? 0,
  };
}

/** A fixed reply, so the app can be tried without an account at either provider. */
export function sampleReply(input: string): string {
  const quoted = input.replace(/\s+/g, ' ').trim();
  return [
    '### This is a sample reply',
    '',
    'No AI model was used. It is here so you can try saving, editing, searching and exporting a conversation.',
    '',
    `**You wrote:** ${quoted.length > 180 ? `${quoted.slice(0, 177)}...` : quoted}`,
    '',
    'To get real answers:',
    '',
    '1. Add an OpenAI or Anthropic key to your `.env` file.',
    '2. Restart the app.',
    '3. Choose a model at the top of this conversation.',
  ].join('\n');
}
