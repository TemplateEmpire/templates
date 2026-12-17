'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy,
  Download,
  FileText,
  Loader2,
  Pin,
  Plus,
  RefreshCw,
  Search,
  Send,
  Square,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { MarkdownResponse } from '@/components/ai/markdown-response';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';

interface Conversation {
  id: string;
  title: string;
  provider: string;
  model: string;
  systemPrompt: string;
  maxTokens: number;
  pinned: boolean;
  updatedAt: string;
}

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  provider?: string;
  model?: string;
  inputTokens: number;
  outputTokens: number;
  costUsdMicros: number;
  createdAt: string;
}

interface PromptTemplate {
  id: string;
  title: string;
  description: string;
  prompt: string;
  category: string;
  builtIn: boolean;
}

interface ModelOption {
  provider: 'demo' | 'openai' | 'anthropic';
  model: string;
  label: string;
  configured: boolean;
}

interface ProviderHealth {
  provider: string;
  status: 'ready' | 'not_configured';
  configured: boolean;
  models: number;
  message: string;
}

const PROVIDER_NAMES: Record<string, string> = {
  demo: 'Sample replies',
  openai: 'OpenAI',
  anthropic: 'Anthropic',
};

const EMPTY_USAGE = {
  inputTokens: 0,
  outputTokens: 0,
  costUsdMicros: 0,
};

const EMPTY_PROMPT_FORM = {
  title: '',
  description: '',
  category: '',
  prompt: '',
};

const DEFAULT_MAX_TOKENS = 4000;

async function errorMessage(res: Response, fallback: string): Promise<string> {
  const payload = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
  return payload?.error?.message ?? fallback;
}

export function AssistantWorkspace() {
  const { isLoading: authLoading, isAuthenticated, fetchWithAuth } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [active, setActive] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [models, setModels] = useState<ModelOption[]>([]);
  const [providerHealth, setProviderHealth] = useState<ProviderHealth[]>([]);
  const [prompts, setPrompts] = useState<PromptTemplate[]>([]);
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState('');
  const [editingPromptId, setEditingPromptId] = useState<string | null>(null);
  const [promptForm, setPromptForm] = useState(EMPTY_PROMPT_FORM);
  const [promptPending, setPromptPending] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const abortRef = useRef<AbortController | null>(null);

  const usage = useMemo(() => {
    return messages.reduce(
      (acc, message) => {
        acc.inputTokens += message.inputTokens;
        acc.outputTokens += message.outputTokens;
        acc.costUsdMicros += message.costUsdMicros;
        return acc;
      },
      { ...EMPTY_USAGE },
    );
  }, [messages]);

  const loadConversation = useCallback(
    async (id: string) => {
      const res = await fetchWithAuth(`/api/ai/conversations/${id}`);
      if (!res.ok) {
        toast.error('Could not load conversation');
        return;
      }
      const payload = await res.json();
      setActive(payload.data.conversation as Conversation);
      setMessages(payload.data.messages as Message[]);
    },
    [fetchWithAuth],
  );

  const loadConversations = useCallback(async () => {
    const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
    const res = await fetchWithAuth(`/api/ai/conversations${query}`);
    if (!res.ok) {
      toast.error('Could not load conversations');
      return [];
    }
    const payload = await res.json();
    const rows = payload.data as Conversation[];
    setConversations(rows);
    return rows;
  }, [fetchWithAuth, search]);

  const createThread = useCallback(async () => {
    const selectedModel = models.find((model) => model.configured) ?? models[0];
    const res = await fetchWithAuth('/api/ai/conversations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'New conversation',
        provider: selectedModel?.provider ?? 'demo',
        model: selectedModel?.model ?? 'demo-promptfen',
      }),
    });
    if (!res.ok) {
      toast.error('Could not start a conversation');
      return null;
    }
    const payload = await res.json();
    const conversation = payload.data as Conversation;
    setConversations((prev) => [conversation, ...prev]);
    setActive(conversation);
    setMessages([]);
    return conversation;
  }, [fetchWithAuth, models]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      try {
        const [modelsRes, promptsRes, healthRes] = await Promise.all([
          fetchWithAuth('/api/ai/models'),
          fetchWithAuth('/api/ai/prompts'),
          fetchWithAuth('/api/ai/health'),
        ]);
        if (!modelsRes.ok || !promptsRes.ok || !healthRes.ok) {
          toast.error('Could not load your conversations');
          return;
        }
        const modelPayload = await modelsRes.json();
        const promptPayload = await promptsRes.json();
        const healthPayload = await healthRes.json();
        if (cancelled) return;
        setModels(modelPayload.data.models as ModelOption[]);
        setPrompts(promptPayload.data as PromptTemplate[]);
        setProviderHealth(healthPayload.data.providers as ProviderHealth[]);
        const rows = await loadConversations();
        if (cancelled) return;
        if (rows[0]) {
          await loadConversation(rows[0].id);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated, fetchWithAuth, loadConversation, loadConversations]);

  const activeModel = models.find((model) => model.provider === active?.provider && model.model === active?.model);
  const latestAssistantMessage = lastAssistant(messages);
  const modelNote = !activeModel || activeModel.provider === 'demo'
    ? 'Sample replies only'
    : activeModel.configured ? 'Ready' : 'No key set, so replies are samples';

  async function updateActive(patch: Partial<Conversation>) {
    if (!active) return;
    setActive({ ...active, ...patch });
    const res = await fetchWithAuth(`/api/ai/conversations/${active.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const payload = await res.json();
      setActive(payload.data as Conversation);
      void loadConversations();
      return;
    }
    toast.error(await errorMessage(res, 'Could not save that change'));
    void loadConversation(active.id);
  }

  async function deleteActive() {
    if (!active || !confirm('Delete this conversation? This cannot be undone.')) return;
    const res = await fetchWithAuth(`/api/ai/conversations/${active.id}`, { method: 'DELETE' });
    if (!res.ok) {
      toast.error('Could not delete this conversation');
      return;
    }
    setActive(null);
    setMessages([]);
    const rows = await loadConversations();
    if (rows[0]) await loadConversation(rows[0].id);
  }

  async function sendMessage(message = draft) {
    const text = message.trim();
    if (!text) return;

    const conversation = active ?? (await createThread());
    if (!conversation) return;

    if (message === draft) setDraft('');
    setStreamingText('');
    setIsSending(true);
    const controller = new AbortController();
    abortRef.current = controller;
    const optimistic: Message = {
      id: `local-${Date.now()}`,
      role: 'user',
      content: text,
      inputTokens: 0,
      outputTokens: 0,
      costUsdMicros: 0,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);

    try {
      const res = await fetchWithAuth(`/api/ai/conversations/${conversation.id}/messages`, {
        method: 'POST',
        headers: { 'Accept': 'text/event-stream', 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: text }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        toast.error(await errorMessage(res, 'Could not get a reply'));
        await loadConversation(conversation.id);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';
        for (const event of events) {
          const dataLine = event.split('\n').find((line) => line.startsWith('data: '));
          if (!dataLine) continue;
          const data = JSON.parse(dataLine.slice(6)) as { chunk?: string };
          if (data.chunk) {
            setStreamingText((prev) => `${prev}${data.chunk}`);
          }
        }
      }
      await loadConversation(conversation.id);
      void loadConversations();
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        toast.error('Could not get a reply');
      }
    } finally {
      abortRef.current = null;
      setStreamingText('');
      setIsSending(false);
    }
  }

  function stopStream() {
    abortRef.current?.abort();
    setIsSending(false);
  }

  function startEdit(message: Message) {
    setEditingMessageId(message.id);
    setEditingDraft(message.content);
  }

  async function saveEdit(messageId: string) {
    if (!active) return;
    const content = editingDraft.trim();
    if (!content) return;
    const res = await fetchWithAuth(`/api/ai/conversations/${active.id}/messages/${messageId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    });
    if (!res.ok) {
      toast.error('Could not edit message');
      return;
    }
    setEditingMessageId(null);
    setEditingDraft('');
    await loadConversation(active.id);
    void loadConversations();
  }

  async function regenerateLast() {
    if (!active) return;
    setIsSending(true);
    try {
      const res = await fetchWithAuth(`/api/ai/conversations/${active.id}/regenerate`, { method: 'POST' });
      if (!res.ok) {
        toast.error(await errorMessage(res, 'Could not get a new reply'));
        return;
      }
      await loadConversation(active.id);
      void loadConversations();
    } finally {
      setIsSending(false);
    }
  }

  async function copyLatest() {
    if (!latestAssistantMessage) return;
    try {
      await navigator.clipboard.writeText(latestAssistantMessage.content);
      toast.success('Copied');
    } catch {
      toast.error('Your browser blocked copying');
    }
  }

  async function exportActiveConversation() {
    if (!active) return;
    const response = await fetchWithAuth(`/api/ai/conversations/${active.id}/export?format=markdown`);
    if (!response.ok) {
      toast.error('Could not export conversation');
      return;
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${active.title.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'conversation'}.md`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  function startPromptEdit(prompt: PromptTemplate) {
    if (prompt.builtIn) {
      toast.info('Built-in prompts cannot be edited');
      return;
    }
    setEditingPromptId(prompt.id);
    setPromptForm({
      title: prompt.title,
      description: prompt.description,
      category: prompt.category,
      prompt: prompt.prompt,
    });
  }

  function resetPromptForm() {
    setEditingPromptId(null);
    setPromptForm(EMPTY_PROMPT_FORM);
  }

  async function savePromptTemplate() {
    const promptIdAtSubmit = editingPromptId;
    const input = {
      title: promptForm.title.trim(),
      description: promptForm.description.trim(),
      category: promptForm.category.trim(),
      prompt: promptForm.prompt.trim(),
    };
    if (!input.title || !input.description || !input.category || !input.prompt) {
      toast.error('Complete all prompt fields');
      return;
    }

    setPromptPending(true);
    try {
      const res = await fetchWithAuth(
        promptIdAtSubmit ? `/api/ai/prompts/${promptIdAtSubmit}` : '/api/ai/prompts',
        {
          method: promptIdAtSubmit ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        },
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error?.message ?? 'Could not save prompt');
        return;
      }
      const payload = await res.json();
      const saved = payload.data as PromptTemplate;
      setPrompts((prev) =>
        promptIdAtSubmit
          ? prev.map((prompt) => (prompt.id === saved.id ? saved : prompt))
          : [...prev, saved].sort((a, b) => `${a.category}${a.title}`.localeCompare(`${b.category}${b.title}`)),
      );
      if (editingPromptId === promptIdAtSubmit) resetPromptForm();
      toast.success(promptIdAtSubmit ? 'Prompt updated' : 'Prompt created');
    } catch {
      toast.error('Network error');
    } finally {
      setPromptPending(false);
    }
  }

  async function deletePromptTemplate(id: string) {
    if (!confirm('Delete this saved prompt?')) return;
    setPromptPending(true);
    try {
      const res = await fetchWithAuth(`/api/ai/prompts/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        toast.error('Could not delete prompt');
        return;
      }
      setPrompts((prev) => prev.filter((prompt) => prompt.id !== id));
      if (editingPromptId === id) resetPromptForm();
      toast.success('Prompt deleted');
    } catch {
      toast.error('Network error');
    } finally {
      setPromptPending(false);
    }
  }

  if (isLoading || authLoading) {
    return (
      <div className="grid min-h-[70vh] place-items-center rounded-xl border border-border bg-card">
        <Loader2 className="size-6 animate-spin text-accent" role="img" aria-label="Loading conversations" />
      </div>
    );
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[18rem_minmax(0,1fr)_22rem]">
      <aside className="rounded-xl border border-border bg-card">
        <div className="border-b border-border p-3">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h1 className="font-display text-lg font-semibold">Conversations</h1>
            </div>
            <button
              type="button"
              onClick={() => void createThread()}
              className="rounded-md border border-border p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="New conversation"
            >
              <Plus className="size-4" />
            </button>
          </div>
          <label className="flex items-center gap-2 rounded-md border border-border bg-background px-2 py-1.5 text-sm">
            <Search className="size-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onBlur={() => void loadConversations()}
              onKeyDown={(event) => event.key === 'Enter' && void loadConversations()}
              className="min-w-0 flex-1 bg-transparent placeholder:text-muted-foreground"
              placeholder="Search by title"
              aria-label="Search conversations"
            />
          </label>
        </div>
        <div className="max-h-[68vh] space-y-1 overflow-auto p-2">
          {conversations.map((conversation) => (
            <button
              key={conversation.id}
              type="button"
              onClick={() => void loadConversation(conversation.id)}
              aria-current={active?.id === conversation.id ? 'true' : undefined}
              className={cn(
                'w-full rounded-lg px-3 py-2 text-left transition-colors hover:bg-muted',
                active?.id === conversation.id && 'bg-muted',
              )}
            >
              <span className="flex items-center gap-2 text-sm font-medium">
                {conversation.pinned && <Pin className="size-3 text-accent" />}
                {conversation.title}
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">{modelLabel(models, conversation.model)}</span>
            </button>
          ))}
          {conversations.length === 0 && (
            <div className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
              No conversations yet. Write a message to start one.
            </div>
          )}
        </div>
      </aside>

      <main className="rounded-xl border border-border bg-card">
        <div className="flex flex-col gap-3 border-b border-border p-4">
          <div className="min-w-0">
            <input
              value={active?.title ?? 'New conversation'}
              onChange={(event) => active && setActive({ ...active, title: event.target.value })}
              onBlur={() => active && void updateActive({ title: active.title })}
              className="mt-1 w-full bg-transparent font-display text-2xl font-semibold"
              aria-label="Conversation title"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={`${active?.provider ?? 'demo'}:${active?.model ?? 'demo-promptfen'}`}
              onChange={(event) => {
                const [provider, model] = event.target.value.split(':');
                void updateActive({ provider, model } as Partial<Conversation>);
              }}
              className="h-9 rounded-md border border-border bg-background px-3 text-sm"
              aria-label="Model"
            >
              {models.map((model) => (
                <option key={`${model.provider}:${model.model}`} value={`${model.provider}:${model.model}`}>
                  {model.label}{model.configured ? '' : ' (no key)'}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => active && void updateActive({ pinned: !active.pinned })}
              className="rounded-md border border-border p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label={active?.pinned ? 'Unpin conversation' : 'Pin conversation'}
              aria-pressed={active?.pinned ?? false}
            >
              <Pin className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => void deleteActive()}
              className="rounded-md border border-border p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Delete conversation"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        </div>

        <div className="grid border-b border-border text-sm md:grid-cols-3">
          <Metric label="Tokens sent" value={usage.inputTokens.toLocaleString('en-GB')} />
          <Metric label="Tokens received" value={usage.outputTokens.toLocaleString('en-GB')} />
          <Metric label="Estimated cost" value={`$${(usage.costUsdMicros / 1_000_000).toFixed(4)}`} />
        </div>

        <div className="max-h-[48vh] min-h-[42vh] space-y-4 overflow-auto p-4">
          {messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              editing={editingMessageId === message.id}
              editValue={editingDraft}
              onCancelEdit={() => {
                setEditingMessageId(null);
                setEditingDraft('');
              }}
              onChangeEdit={setEditingDraft}
              onEdit={message.role === 'user' ? startEdit : undefined}
              onSaveEdit={() => void saveEdit(message.id)}
            />
          ))}
          {streamingText && (
            <MessageBubble
              message={{
                id: 'streaming',
                role: 'assistant',
                content: streamingText,
                inputTokens: 0,
                outputTokens: 0,
                costUsdMicros: 0,
                createdAt: new Date().toISOString(),
              }}
              streaming
            />
          )}
          {messages.length === 0 && !streamingText && (
            <div className="grid min-h-[34vh] place-items-center rounded-xl border border-dashed border-border text-center">
              <div className="max-w-md px-6">
                <FileText className="mx-auto mb-3 size-8 text-accent" />
                <h2 className="font-display text-xl font-semibold">What do you need help with?</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Write a message below, or start from a saved prompt. Everything you send is kept here so you can come back to it.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-border p-4">
          <div className="mb-3 grid gap-3 md:grid-cols-[1fr_9rem]">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-muted-foreground">Instructions for the assistant</span>
              <input
                value={active?.systemPrompt ?? ''}
                onChange={(event) => active && setActive({ ...active, systemPrompt: event.target.value })}
                onBlur={() => active && void updateActive({ systemPrompt: active.systemPrompt })}
                className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
              />
            </label>
            <NumberField
              key={`${active?.id ?? 'new'}-${active?.maxTokens ?? DEFAULT_MAX_TOKENS}`}
              label="Reply limit (tokens)"
              value={active?.maxTokens ?? DEFAULT_MAX_TOKENS}
              min={1000}
              max={16000}
              onCommit={(value) => void updateActive({ maxTokens: value })}
            />
          </div>
          <div className="rounded-xl border border-border bg-background p-2">
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
                  void sendMessage();
                }
              }}
              className="min-h-24 w-full resize-none bg-transparent p-2 text-sm placeholder:text-muted-foreground"
              placeholder="Write a message. Ctrl or Cmd and Enter sends it."
              aria-label="Message"
            />
            <div className="flex flex-col gap-2 border-t border-border pt-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  className="h-9 rounded-md border border-border bg-card px-2 text-sm"
                  onChange={(event) => {
                    const prompt = prompts.find((item) => item.id === event.target.value);
                    if (prompt) setDraft((prev) => `${prompt.prompt}${prev}`);
                  }}
                  value=""
                  aria-label="Use a saved prompt"
                >
                  <option value="" disabled>Use a saved prompt</option>
                  {prompts.map((prompt) => (
                    <option key={prompt.id} value={prompt.id}>{prompt.category}: {prompt.title}</option>
                  ))}
                </select>
                <span className="text-xs text-muted-foreground">
                  {modelNote}
                </span>
              </div>
              <div className="flex gap-2">
                {isSending ? (
                  <button type="button" onClick={stopStream} className="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-sm hover:bg-muted">
                    <Square className="size-4" />
                    Stop
                  </button>
                ) : (
                  <button type="button" onClick={() => void sendMessage()} className="inline-flex h-9 items-center gap-2 rounded-md bg-accent px-3 text-sm font-medium text-accent-foreground">
                    <Send className="size-4" />
                    Send
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <aside className="space-y-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <h2 className="font-display text-lg font-semibold">Latest reply</h2>
          <div className="mt-3 max-h-72 overflow-auto rounded-lg border border-border bg-background p-3 text-sm">
            <MarkdownResponse content={latestAssistantMessage?.content ?? (streamingText || 'The latest reply appears here, ready to copy.')} />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void copyLatest()}
              disabled={!latestAssistantMessage}
              className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm hover:bg-muted disabled:cursor-not-allowed disabled:text-muted-foreground"
            >
              <Copy className="size-4" />
              Copy
            </button>
            {active ? (
              <button
                type="button"
                onClick={() => void exportActiveConversation()}
                className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm hover:bg-muted"
              >
                <Download className="size-4" />
                Export
              </button>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex cursor-not-allowed items-center gap-2 rounded-md border border-border px-3 py-2 text-sm text-muted-foreground"
              >
                <Download className="size-4" />
                Export
              </button>
            )}
            <button
              type="button"
              onClick={() => void regenerateLast()}
              disabled={isSending || !messages.some((message) => message.role === 'user')}
              className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm hover:bg-muted disabled:cursor-not-allowed disabled:text-muted-foreground"
            >
              <RefreshCw className="size-4" />
              Try again
            </button>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <h2 className="font-display text-lg font-semibold">Model providers</h2>
          <div className="mt-3 space-y-2">
            {providerHealth.map((provider) => (
              <div key={provider.provider} className="rounded-md border border-border px-3 py-2 text-sm">
                <div className="flex items-center justify-between">
                  <span>{PROVIDER_NAMES[provider.provider] ?? provider.provider}</span>
                  <span className={cn('text-xs', provider.configured ? 'text-secondary' : 'text-muted-foreground')}>
                    {provider.configured ? 'Ready' : 'No key'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{provider.message}</p>
              </div>
            ))}
            {providerHealth.length === 0 && models.map((model) => (
              <div key={`${model.provider}:${model.model}`} className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm">
                <span>{model.label}</span>
                <span className={cn('text-xs', model.configured ? 'text-secondary' : 'text-muted-foreground')}>
                  {model.configured ? 'Ready' : 'No key'}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold">
                {editingPromptId ? 'Edit prompt' : 'Saved prompts'}
              </h2>
            </div>
            {editingPromptId && (
              <button
                type="button"
                onClick={resetPromptForm}
                className="rounded-md border border-border px-2 py-1 text-xs text-muted-foreground hover:bg-muted"
              >
                New
              </button>
            )}
          </div>
          <div className="mt-3 grid gap-2">
            <input
              value={promptForm.title}
              onChange={(event) => setPromptForm((prev) => ({ ...prev, title: event.target.value }))}
              className="h-9 rounded-md border border-border bg-background px-3 text-sm"
              placeholder="Title"
              aria-label="Prompt title"
            />
            <input
              value={promptForm.category}
              onChange={(event) => setPromptForm((prev) => ({ ...prev, category: event.target.value }))}
              className="h-9 rounded-md border border-border bg-background px-3 text-sm"
              placeholder="Category"
              aria-label="Prompt category"
            />
            <input
              value={promptForm.description}
              onChange={(event) => setPromptForm((prev) => ({ ...prev, description: event.target.value }))}
              className="h-9 rounded-md border border-border bg-background px-3 text-sm"
              placeholder="Description"
              aria-label="Prompt description"
            />
            <textarea
              value={promptForm.prompt}
              onChange={(event) => setPromptForm((prev) => ({ ...prev, prompt: event.target.value }))}
              className="min-h-24 resize-none rounded-md border border-border bg-background px-3 py-2 text-sm"
              placeholder="Prompt text"
              aria-label="Prompt body"
            />
            <button
              type="button"
              onClick={() => void savePromptTemplate()}
              disabled={promptPending}
              className="rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-foreground disabled:opacity-60"
            >
              {promptPending ? 'Saving...' : editingPromptId ? 'Save changes' : 'Save as a new prompt'}
            </button>
          </div>
          <div className="mt-4 max-h-56 space-y-2 overflow-auto">
            {prompts.map((prompt) => (
              <div key={prompt.id} className="rounded-md border border-border px-3 py-2 text-sm">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{prompt.title}</p>
                    <p className="text-xs text-muted-foreground">{prompt.category}</p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => setDraft((prev) => `${prompt.prompt}${prev}`)}
                      aria-label={`Use ${prompt.title}`}
                      className="rounded border border-border px-2 py-1 text-xs hover:bg-muted"
                    >
                      Use
                    </button>
                    {!prompt.builtIn && (
                      <>
                        <button
                          type="button"
                          onClick={() => startPromptEdit(prompt)}
                          aria-label={`Edit ${prompt.title}`}
                          className="rounded border border-border px-2 py-1 text-xs hover:bg-muted"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void deletePromptTemplate(prompt.id)}
                          aria-label={`Delete ${prompt.title}`}
                          disabled={promptPending}
                          className="rounded border border-border px-2 py-1 text-xs text-destructive hover:bg-destructive/10 disabled:opacity-60"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{prompt.description}</p>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-border p-3 md:border-b-0 md:border-r last:md:border-r-0">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-lg font-semibold">{value}</p>
    </div>
  );
}

function NumberField({
  label,
  value,
  min,
  max,
  onCommit,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onCommit: (value: number) => void;
}) {
  const [text, setText] = useState(String(value));

  // Saves when you leave the field, so half-typed numbers are never sent.
  function commit() {
    const next = Math.min(max, Math.max(min, Math.round(Number(text)) || value));
    setText(String(next));
    if (next !== value) onCommit(next);
  }

  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-muted-foreground">{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        step={500}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onBlur={commit}
        className="h-9 w-full rounded-md border border-border bg-background px-2 text-sm"
      />
    </label>
  );
}

function MessageBubble({
  editValue = '',
  editing = false,
  message,
  onCancelEdit,
  onChangeEdit,
  onEdit,
  onSaveEdit,
  streaming = false,
}: {
  editValue?: string;
  editing?: boolean;
  message: Message;
  onCancelEdit?: () => void;
  onChangeEdit?: (value: string) => void;
  onEdit?: (message: Message) => void;
  onSaveEdit?: () => void;
  streaming?: boolean;
}) {
  const isAssistant = message.role === 'assistant';
  return (
    <article className={cn('flex', isAssistant ? 'justify-start' : 'justify-end')}>
      <div className={cn('max-w-[88%] rounded-xl border border-border p-3 text-sm', isAssistant ? 'bg-background' : 'bg-accent text-accent-foreground')}>
        <div className="mb-2 flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-2">
            {isAssistant ? 'Assistant' : 'You'}
            {streaming && <Loader2 className="size-3 animate-spin" />}
          </span>
          {!isAssistant && onEdit && !editing && (
            <button type="button" onClick={() => onEdit(message)} className="underline-offset-2 hover:underline">
              Edit
            </button>
          )}
        </div>
        {isAssistant && message.model && (
          <p className="mb-2 text-xs text-muted-foreground">
            {message.provider === 'demo' ? 'Sample reply, no AI used' : message.model}
          </p>
        )}
        {editing ? (
          <div className="space-y-2">
            <textarea
              value={editValue}
              onChange={(event) => onChangeEdit?.(event.target.value)}
              className="min-h-24 w-full rounded-md border border-border bg-background p-2 text-foreground"
              aria-label="Edit message"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={onCancelEdit} className="rounded-md border border-border px-3 py-1 text-xs">
                Cancel
              </button>
              <button type="button" onClick={onSaveEdit} className="rounded-md bg-background px-3 py-1 text-xs text-foreground">
                Save
              </button>
            </div>
          </div>
        ) : isAssistant ? (
          <MarkdownResponse content={message.content} />
        ) : (
          <pre className="whitespace-pre-wrap font-sans">{message.content}</pre>
        )}
      </div>
    </article>
  );
}

function lastAssistant(messages: Message[]): Message | undefined {
  return [...messages].reverse().find((message) => message.role === 'assistant');
}

function modelLabel(models: ModelOption[], model: string): string {
  return models.find((option) => option.model === model)?.label ?? model;
}
