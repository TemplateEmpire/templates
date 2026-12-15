'use client';

/**
 * SystemSettingsView — Phase 4 B7.
 *
 * Tabs by category (general / security / email / integrations); each tab
 * lists its settings with an inline editor matching the setting `type`:
 *   - string  → <Input>
 *   - number  → <Input type="number">
 *   - boolean → <Switch>
 *   - json    → <textarea> with JSON.parse validation on save
 *   - select  → <select> populated from metadata.options[]
 *
 * Save is per-row (explicit Save button) so the user can stage a change
 * and discard it. Secret values render masked with a Reveal toggle (which
 * fetches the unmasked record via `?reveal=true`). Production should
 * re-prompt the password before reveal — out of scope for B7 (noted in
 * code so developers can drop in a re-auth modal).
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, Eye, EyeOff, Save, RotateCcw } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

type SettingType = 'string' | 'number' | 'boolean' | 'json' | 'select';

interface Setting {
  key: string;
  value: unknown;
  category: string;
  label: string;
  description: string | null;
  type: SettingType;
  metadata: Record<string, unknown>;
  isSecret: boolean;
  updatedAt: string;
  updatedBy: string | null;
}

const CATEGORIES: Array<{ value: string; label: string }> = [
  { value: 'general', label: 'General' },
  { value: 'security', label: 'Security' },
  { value: 'email', label: 'Email' },
  { value: 'integrations', label: 'Integrations' },
];

export function SystemSettingsView() {
  const { isAuthenticated, isLoading: authLoading, fetchWithAuth } = useAuth();
  const [items, setItems] = useState<Setting[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('general');

  const load = useCallback(async () => {
    if (authLoading || !isAuthenticated) return;
    try {
      const res = await fetchWithAuth('/api/admin/settings');
      if (!res.ok) {
        throw new Error(`Settings load failed (${res.status})`);
      }
      const body = (await res.json()) as { data: { items: Setting[] } };
      setItems(body.data.items);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  }, [authLoading, isAuthenticated, fetchWithAuth]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Auth-gated client fetch pattern: effect triggers only after auth resolves; load is a stable useCallback.
    load();
  }, [load]);

  const replaceItem = useCallback((next: Setting) => {
    setItems((prev) => (prev ? prev.map((s) => (s.key === next.key ? next : s)) : prev));
  }, []);

  const groupedByCategory = useMemo(() => {
    const groups = new Map<string, Setting[]>();
    for (const cat of CATEGORIES) groups.set(cat.value, []);
    for (const item of items ?? []) {
      const list = groups.get(item.category) ?? [];
      list.push(item);
      groups.set(item.category, list);
    }
    return groups;
  }, [items]);

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Could not load settings</CardTitle>
          <CardDescription>{error}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (!items) {
    return (
      <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="mr-2 size-4 animate-spin" /> Loading settings…
      </div>
    );
  }

  return (
    <Tabs value={activeCategory} onValueChange={setActiveCategory}>
      <TabsList>
        {CATEGORIES.map((cat) => (
          <TabsTrigger key={cat.value} value={cat.value}>
            {cat.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {CATEGORIES.map((cat) => {
        const list = groupedByCategory.get(cat.value) ?? [];
        return (
          <TabsContent key={cat.value} value={cat.value} className="space-y-4">
            {list.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No settings in this category.
              </p>
            ) : (
              list.map((s) => (
                <SettingRow
                  key={s.key}
                  setting={s}
                  onUpdated={replaceItem}
                  fetchWithAuth={fetchWithAuth}
                />
              ))
            )}
          </TabsContent>
        );
      })}
    </Tabs>
  );
}

interface SettingRowProps {
  setting: Setting;
  onUpdated: (next: Setting) => void;
  fetchWithAuth: (url: string, init?: RequestInit) => Promise<Response>;
}

function SettingRow({ setting, onUpdated, fetchWithAuth }: SettingRowProps) {
  const [draft, setDraft] = useState<unknown>(setting.value);
  const [revealed, setRevealed] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  // Reset draft when the setting changes (e.g. after a successful save
  // updates updatedAt). Keep this effect dependency-tight so the user
  // doesn't lose their edit while typing.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Sync editor draft to upstream value on save / reveal toggles.
    setDraft(setting.isSecret && revealed !== null ? revealed : setting.value);
  }, [setting.key, setting.value, setting.isSecret, revealed]);

  const dirty = useMemo(() => {
    return JSON.stringify(draft) !== JSON.stringify(
      setting.isSecret && revealed !== null ? revealed : setting.value,
    );
  }, [draft, setting.isSecret, setting.value, revealed]);

  const handleReveal = useCallback(async () => {
    // NOTE for developer: production deployments should re-prompt the user's
    // password here before fetching the unmasked value. Admin Dashboard keeps the
    // flow simple — a one-tap reveal — so the surface compiles out of
    // the box. Replace this handler with a re-auth modal in your fork.
    if (revealed !== null) {
      setRevealed(null);
      setDraft(setting.value);
      return;
    }
    try {
      setBusy(true);
      const res = await fetchWithAuth(
        `/api/admin/settings/${encodeURIComponent(setting.key)}?reveal=true`,
      );
      if (!res.ok) throw new Error(`Reveal failed (${res.status})`);
      const body = (await res.json()) as { data: { setting: Setting } };
      setRevealed(body.data.setting.value);
      setDraft(body.data.setting.value);
    } catch (err) {
      toast.error('Reveal failed', { description: (err as Error).message });
    } finally {
      setBusy(false);
    }
  }, [fetchWithAuth, setting.key, setting.value, revealed]);

  const handleSave = useCallback(async () => {
    setLocalError(null);
    let payloadValue: unknown = draft;
    if (setting.type === 'json') {
      if (typeof draft === 'string') {
        try {
          payloadValue = JSON.parse(draft);
        } catch {
          setLocalError('Value must be valid JSON');
          return;
        }
      }
    }
    if (setting.type === 'number') {
      if (typeof draft === 'string') {
        const n = Number(draft);
        if (!Number.isFinite(n)) {
          setLocalError('Value must be a number');
          return;
        }
        payloadValue = n;
      }
    }
    try {
      setBusy(true);
      const res = await fetchWithAuth(
        `/api/admin/settings/${encodeURIComponent(setting.key)}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ value: payloadValue }),
        },
      );
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as
          | { error?: { message?: string } }
          | null;
        throw new Error(body?.error?.message ?? `Save failed (${res.status})`);
      }
      const body = (await res.json()) as { data: { setting: Setting } };
      onUpdated(body.data.setting);
      // If we updated a secret, the response will be masked again — keep the
      // user in revealed mode by re-storing the value the user just typed.
      if (body.data.setting.isSecret) {
        setRevealed(payloadValue);
      }
      toast.success('Setting updated', { description: setting.label });
    } catch (err) {
      const msg = (err as Error).message;
      setLocalError(msg);
      toast.error('Save failed', { description: msg });
    } finally {
      setBusy(false);
    }
  }, [draft, fetchWithAuth, onUpdated, setting]);

  const handleReset = useCallback(() => {
    setDraft(setting.isSecret && revealed !== null ? revealed : setting.value);
    setLocalError(null);
  }, [setting.value, setting.isSecret, revealed]);

  const masked = setting.isSecret && revealed === null;
  const inputId = `setting-${setting.key}`;

  return (
    <Card>
      <CardHeader className="flex flex-col gap-1 pb-3">
        <div className="flex items-baseline justify-between gap-4">
          <CardTitle className="text-base">{setting.label}</CardTitle>
          <code className="font-mono text-xs text-muted-foreground">{setting.key}</code>
        </div>
        {setting.description && (
          <CardDescription>{setting.description}</CardDescription>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-col gap-2">
          <Label htmlFor={inputId} className="sr-only">
            {setting.label}
          </Label>
          <SettingEditor
            id={inputId}
            setting={setting}
            value={draft}
            masked={masked}
            onChange={setDraft}
          />
        </div>
        {localError && (
          <p role="alert" className="text-xs text-destructive">
            {localError}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          {setting.isSecret && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReveal}
              disabled={busy}
              aria-pressed={revealed !== null}
            >
              {revealed !== null ? (
                <>
                  <EyeOff className="mr-1 size-3.5" /> Hide
                </>
              ) : (
                <>
                  <Eye className="mr-1 size-3.5" /> Reveal
                </>
              )}
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={busy || !dirty}
          >
            {busy ? (
              <Loader2 className="mr-1 size-3.5 animate-spin" />
            ) : (
              <Save className="mr-1 size-3.5" />
            )}
            Save
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleReset}
            disabled={busy || !dirty}
          >
            <RotateCcw className="mr-1 size-3.5" /> Reset
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

interface SettingEditorProps {
  id: string;
  setting: Setting;
  value: unknown;
  masked: boolean;
  onChange: (next: unknown) => void;
}

function SettingEditor({ id, setting, value, masked, onChange }: SettingEditorProps) {
  if (masked) {
    // Disabled placeholder rendering — the user must press Reveal first.
    return (
      <Input
        id={id}
        type="password"
        value={'••••••••'}
        readOnly
        disabled
        aria-label={`${setting.label} (masked)`}
      />
    );
  }

  switch (setting.type) {
    case 'boolean':
      return (
        <div className="flex items-center gap-3">
          <Switch
            id={id}
            checked={Boolean(value)}
            onCheckedChange={(next) => onChange(next)}
          />
          <span className="text-sm text-muted-foreground">
            {value ? 'Enabled' : 'Disabled'}
          </span>
        </div>
      );

    case 'number':
      return (
        <Input
          id={id}
          type="number"
          value={typeof value === 'number' ? value : String(value ?? '')}
          min={typeof setting.metadata.min === 'number' ? setting.metadata.min : undefined}
          max={typeof setting.metadata.max === 'number' ? setting.metadata.max : undefined}
          onChange={(e) => onChange(e.target.value)}
        />
      );

    case 'select': {
      const options = Array.isArray(setting.metadata.options)
        ? (setting.metadata.options as unknown[]).map(String)
        : [];
      return (
        <select
          id={id}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChange(e.target.value)}
          className="border-input h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
        >
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      );
    }

    case 'json': {
      const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
      return (
        <textarea
          id={id}
          rows={5}
          value={text}
          onChange={(e) => onChange(e.target.value)}
          className="border-input w-full rounded-md border bg-transparent px-3 py-2 font-mono text-xs shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
          spellCheck={false}
        />
      );
    }

    case 'string':
    default:
      return (
        <Input
          id={id}
          type="text"
          value={typeof value === 'string' ? value : String(value ?? '')}
          maxLength={
            typeof setting.metadata.maxLength === 'number'
              ? setting.metadata.maxLength
              : undefined
          }
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }
}
