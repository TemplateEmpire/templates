import { NextRequest } from 'next/server';
import { requireSession } from '@/lib/auth/get-session';
import { handleApiError, jsonResponse } from '@/lib/api-utils';
import { getAiModels } from '@/services/ai.service';

export async function GET(request: NextRequest) {
  try {
    await requireSession(request);
    const models = getAiModels();
    return jsonResponse({
      models,
      providers: [
        { id: 'demo', label: 'Demo', configured: true },
        { id: 'openai', label: 'OpenAI', configured: models.some((model) => model.provider === 'openai' && model.configured) },
        { id: 'anthropic', label: 'Anthropic', configured: models.some((model) => model.provider === 'anthropic' && model.configured) },
      ],
    });
  } catch (error) {
    return handleApiError(error, request);
  }
}
