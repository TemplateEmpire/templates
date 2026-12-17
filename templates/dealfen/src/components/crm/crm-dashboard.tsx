'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  CalendarClock,
  Download,
  Pencil,
  PanelRightOpen,
  Plus,
  Search,
  Trash2,
  TrendingUp,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';

interface Company {
  id: string;
  name: string;
  domain: string | null;
  industry: string | null;
  notes?: string | null;
}

interface Contact {
  id: string;
  companyId?: string | null;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  role: string | null;
  tags: string[];
  notes?: string | null;
}

interface Deal {
  id: string;
  title: string;
  valueCents: number;
  expectedCloseDate: string | null;
  status: string;
  company: Company | null;
  contact: Contact | null;
}

interface PipelineStageDraft {
  id?: string;
  name: string;
  position: number;
  probability: number;
}

interface EmailTemplate {
  id: string;
  title: string;
  subject: string;
  body: string;
}

interface EmailEvent {
  id: string;
  subject: string;
  status: string;
  sentAt: string;
  openedAt: string | null;
}

interface Stage {
  id: string;
  name: string;
  position: number;
  probability: number;
  valueCents: number;
  weightedCents: number;
  deals: Deal[];
}

interface CrmDashboardData {
  pipeline: { id: string; name: string };
  stages: Stage[];
  metrics: {
    totalPipelineCents: number;
    weightedForecastCents: number;
    wonRevenueCents: number;
    openDeals: number;
    conversionRate: number;
    avgDealSizeCents: number;
  };
  contacts: Contact[];
  companies: Company[];
  tasks: Array<{ id: string; title: string; dueAt: string; priority: string; status: string }>;
  activities: Array<{ id: string; title: string; type: string; activityAt: string }>;
  templates: EmailTemplate[];
  emailEvents: EmailEvent[];
}

interface DealDetail {
  deal: Pick<Deal, 'id' | 'title' | 'valueCents' | 'expectedCloseDate' | 'status'> & { lostReason?: string | null };
  company: Company | null;
  contact: Contact | null;
  pipeline: { id: string; name: string } | null;
  stage: { id: string; name: string; probability: number } | null;
  activities: Array<{ id: string; title: string; type: string; notes: string | null; activityAt: string }>;
  tasks: Array<{ id: string; title: string; dueAt: string; priority: string; status: string }>;
  emailEvents: EmailEvent[];
}

interface ContactDetail {
  contact: Contact & { phone: string | null; notes: string | null };
  company: Company | null;
  deals: Array<Pick<Deal, 'id' | 'title' | 'valueCents' | 'status'>>;
  activities: Array<{ id: string; title: string; type: string; notes: string | null; activityAt: string }>;
  tasks: Array<{ id: string; title: string; dueAt: string; priority: string; status: string }>;
  emailEvents: EmailEvent[];
}

interface ActivityItem {
  id: string;
  title: string;
  type: string;
  activityAt: string;
  deal?: Pick<Deal, 'title'> | null;
  contact?: Pick<Contact, 'firstName' | 'lastName'> | null;
}

interface ActivityPageData {
  tasks: CrmDashboardData['tasks'];
  activities: ActivityItem[];
  contacts: Array<Pick<Contact, 'id' | 'firstName' | 'lastName'>>;
  deals: Array<Pick<Deal, 'id' | 'title'>>;
}

interface ContactsPageData {
  contacts: Contact[];
  companies: Company[];
}

interface ReportData {
  metrics: CrmDashboardData['metrics'];
  byStage: Array<
    Pick<Stage, 'id' | 'name' | 'valueCents' | 'weightedCents' | 'probability'> & {
      dealCount: number;
    }
  >;
}

interface ImportResult {
  accepted?: number;
  imported?: number;
  rejected: number;
}

const emptyDealForm = {
  title: '',
  value: '25000',
  companyId: '',
  contactId: '',
  stageId: '',
  expectedCloseDate: '',
};

const emptyTemplateForm = {
  title: '',
  subject: '',
  body: 'Hi {{firstName}},\n\nFollowing up on {{dealTitle}} with {{company}}.',
};

const emptyContactForm = {
  companyId: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  role: '',
  tags: '',
  notes: '',
};

const emptyCompanyForm = {
  name: '',
  domain: '',
  industry: '',
  notes: '',
};

const emptyActivityForm = {
  contactId: '',
  dealId: '',
  durationMinutes: '',
  type: 'call',
  title: '',
  notes: '',
  activityAt: '',
};

const emptyTaskForm = {
  contactId: '',
  dealId: '',
  title: '',
  dueAt: '',
  priority: 'normal',
};

function datetimeLocalToIso(value: string): string {
  if (!value) return new Date().toISOString();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

export function CrmDashboard() {
  const { isLoading: authLoading, isAuthenticated, fetchWithAuth } = useAuth();
  const [data, setData] = useState<CrmDashboardData | null>(null);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [selectedDealDetail, setSelectedDealDetail] = useState<DealDetail | null>(null);
  const [stageDrafts, setStageDrafts] = useState<PipelineStageDraft[]>([]);
  const [search, setSearch] = useState('');
  const [dragDealId, setDragDealId] = useState<string | null>(null);
  const [dealFormOpen, setDealFormOpen] = useState(false);
  const [dealForm, setDealForm] = useState(emptyDealForm);
  const [templateFormOpen, setTemplateFormOpen] = useState(false);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [templateForm, setTemplateForm] = useState(emptyTemplateForm);
  const [lostReason, setLostReason] = useState('No decision');

  const load = useCallback(async () => {
    const res = await fetchWithAuth('/api/crm/dashboard');
    if (!res.ok) {
      toast.error('Could not load CRM pipeline');
      return;
    }
    const payload = await res.json();
    const nextData = payload.data as CrmDashboardData;
    setData(nextData);
    setStageDrafts(nextData.stages.map(({ id, name, position, probability }) => ({ id, name, position, probability })));
    setDealForm((current) => ({ ...current, stageId: current.stageId || nextData.stages[0]?.id || '' }));
  }, [fetchWithAuth]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- auth-gated async fetch hydrates the CRM workspace after session cookies are available.
    void load();
  }, [authLoading, isAuthenticated, load]);

  const filteredStages = useMemo(() => {
    if (!data) return [];
    const term = search.trim().toLowerCase();
    if (!term) return data.stages;
    return data.stages.map((stage) => ({
      ...stage,
      deals: stage.deals.filter((deal) =>
        `${deal.title} ${deal.company?.name ?? ''} ${deal.contact?.firstName ?? ''} ${deal.contact?.lastName ?? ''}`
          .toLowerCase()
          .includes(term),
      ),
    }));
  }, [data, search]);

  async function createDealFromForm() {
    if (!data) return;
    const response = await fetchWithAuth('/api/crm/deals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: dealForm.title,
        valueCents: Math.round(Number(dealForm.value || 0) * 100),
        companyId: dealForm.companyId || null,
        contactId: dealForm.contactId || null,
        pipelineId: data.pipeline.id,
        stageId: dealForm.stageId || data.stages[0]?.id,
        expectedCloseDate: dealForm.expectedCloseDate || null,
      }),
    });
    if (!response.ok) {
      toast.error('Could not create deal');
      return;
    }
    toast.success('Deal created');
    setDealForm({ ...emptyDealForm, stageId: data.stages[0]?.id ?? '' });
    setDealFormOpen(false);
    await load();
  }

  async function moveDeal(dealId: string, stageId: string) {
    const res = await fetchWithAuth(`/api/crm/deals/${dealId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stageId }),
    });
    if (!res.ok) {
      toast.error('Could not move deal');
      return;
    }
    await load();
  }

  async function markDeal(dealId: string, status: 'won' | 'lost') {
    const response = await fetchWithAuth(`/api/crm/deals/${dealId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, lostReason: status === 'lost' ? lostReason : null }),
    });
    if (!response.ok) {
      toast.error('Could not update deal');
      return;
    }
    setSelectedDeal(null);
    setLostReason('No decision');
    await load();
  }

  async function openDeal(deal: Deal) {
    setSelectedDeal(deal);
    setSelectedDealDetail(null);
    const response = await fetchWithAuth(`/api/crm/deals/${deal.id}`);
    if (!response.ok) {
      toast.error('Could not load deal detail');
      return;
    }
    const payload = await response.json();
    setSelectedDealDetail(payload.data as DealDetail);
  }

  async function saveStages() {
    if (!data) return;
    const response = await fetchWithAuth(`/api/crm/pipelines/${data.pipeline.id}/stages`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(stageDrafts.map((stage, index) => ({ ...stage, position: index + 1 }))),
    });
    if (!response.ok) {
      toast.error('Could not save pipeline stages');
      return;
    }
    toast.success('Pipeline stages updated');
    await load();
  }

  async function sendTemplate(template: EmailTemplate) {
    if (!data) return;
    const contact = selectedDeal?.contact ?? data.contacts[0];
    if (!contact) {
      toast.error('Add a contact before sending a template');
      return;
    }
    const response = await fetchWithAuth('/api/crm/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        templateId: template.id,
        contactId: contact.id,
        dealId: selectedDeal?.id ?? null,
      }),
    });
    if (!response.ok) {
      toast.error('Could not send CRM email');
      return;
    }
    toast.success(`Sent "${template.title}" to ${contact.firstName}`);
    await load();
  }

  function startTemplateEdit(template: EmailTemplate) {
    setEditingTemplateId(template.id);
    setTemplateForm({ title: template.title, subject: template.subject, body: template.body });
    setTemplateFormOpen(true);
  }

  async function saveTemplate() {
    const response = await fetchWithAuth(
      editingTemplateId ? `/api/crm/email/templates/${editingTemplateId}` : '/api/crm/email/templates',
      {
        method: editingTemplateId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(templateForm),
      },
    );
    if (!response.ok) {
      toast.error('Could not save email template');
      return;
    }
    toast.success(editingTemplateId ? 'Template updated' : 'Template created');
    setTemplateForm(emptyTemplateForm);
    setEditingTemplateId(null);
    setTemplateFormOpen(false);
    await load();
  }

  async function deleteTemplate(templateId: string) {
    const response = await fetchWithAuth(`/api/crm/email/templates/${templateId}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      toast.error('Could not delete email template');
      return;
    }
    toast.success('Template deleted');
    await load();
  }

  if (!data) {
    return <LoadingPanel />;
  }

  return (
    <div className="space-y-5">
      <header className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            Revenue command center
          </p>
          <h1 className="font-display text-3xl font-semibold">Pipeline: {data.pipeline.name}</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Drag deals between stages, open one to see its history, and watch the forecast change as you go.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/api/crm/contacts?format=csv"
            download
            className="inline-flex h-10 items-center gap-2 rounded-md border border-border px-3 text-sm hover:bg-muted"
          >
            <Download className="size-4" />
            Export contacts
          </a>
          <button
            type="button"
            onClick={() => setDealFormOpen((open) => !open)}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-3 text-sm font-medium text-accent-foreground"
          >
            <Plus className="size-4" />
            New deal
          </button>
        </div>
      </header>

      {dealFormOpen && (
        <section className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-semibold">Create deal</h2>
              <p className="text-sm text-muted-foreground">
                Add a qualified opportunity to the active pipeline.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDealFormOpen(false)}
              className="rounded-md border border-border px-3 py-2 text-sm hover:bg-muted"
            >
              Cancel
            </button>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <label className="text-sm font-medium">
              Deal title
              <input
                value={dealForm.title}
                onChange={(event) => setDealForm((form) => ({ ...form, title: event.target.value }))}
                className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                placeholder="Acme expansion"
              />
            </label>
            <label className="text-sm font-medium">
              Value
              <input
                type="number"
                min="0"
                step="100"
                value={dealForm.value}
                onChange={(event) => setDealForm((form) => ({ ...form, value: event.target.value }))}
                className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
            <label className="text-sm font-medium">
              Company
              <select
                value={dealForm.companyId}
                onChange={(event) => setDealForm((form) => ({ ...form, companyId: event.target.value }))}
                className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              >
                <option value="">Unassigned</option>
                {data.companies.map((company) => (
                  <option key={company.id} value={company.id}>{company.name}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Contact
              <select
                value={dealForm.contactId}
                onChange={(event) => setDealForm((form) => ({ ...form, contactId: event.target.value }))}
                className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              >
                <option value="">Unassigned</option>
                {data.contacts.map((contact) => (
                  <option key={contact.id} value={contact.id}>
                    {contact.firstName} {contact.lastName}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Stage
              <select
                value={dealForm.stageId}
                onChange={(event) => setDealForm((form) => ({ ...form, stageId: event.target.value }))}
                className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              >
                {data.stages.map((stage) => (
                  <option key={stage.id} value={stage.id}>{stage.name}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Expected close
              <input
                type="date"
                value={dealForm.expectedCloseDate}
                onChange={(event) => setDealForm((form) => ({ ...form, expectedCloseDate: event.target.value }))}
                className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
          </div>
          <button
            type="button"
            onClick={() => void createDealFromForm()}
            className="mt-4 rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-foreground"
          >
            Create deal
          </button>
        </section>
      )}

      <section className="grid gap-3 md:grid-cols-4">
        <Metric
          label="Open pipeline"
          value={money(data.metrics.totalPipelineCents)}
          context={plural(data.metrics.openDeals, 'open deal')}
        />
        <Metric
          label="Weighted forecast"
          value={money(data.metrics.weightedForecastCents)}
          context="Value times stage probability"
        />
        <Metric
          label="Won revenue"
          value={money(data.metrics.wonRevenueCents)}
          context={`${data.metrics.conversionRate}% of deals won`}
        />
        <Metric
          label="Avg deal size"
          value={money(data.metrics.avgDealSizeCents)}
          context="Across open deals"
        />
      </section>

      <label className="flex max-w-xl items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm">
        <Search className="size-4 text-muted-foreground" />
        <input
          aria-label="Search deals"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
          placeholder="Search deals, companies, or contacts"
        />
      </label>

      <section className="rounded-xl border border-border bg-card p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display font-semibold">Stage configuration</h2>
            <p className="text-sm text-muted-foreground">
              Rename stages and set how likely each one is to close.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStageDrafts((stages) => [
                ...stages,
                { name: 'New stage', position: stages.length + 1, probability: 50 },
              ])}
              className="rounded-md border border-border px-3 py-2 text-sm font-medium hover:bg-muted"
            >
              Add stage
            </button>
            <button
              type="button"
              onClick={() => void saveStages()}
              className="rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-foreground"
            >
              Save stages
            </button>
          </div>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          {stageDrafts.map((stage, index) => (
            <div key={stage.id ?? `new-${index}`} className="rounded-lg border border-border p-3">
              <label className="block text-xs uppercase tracking-wide text-muted-foreground">
                Stage name
                <input
                  value={stage.name}
                  onChange={(event) => setStageDrafts((stages) => stages.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, name: event.target.value } : item,
                  ))}
                  className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
                />
              </label>
              <label className="mt-3 block text-xs uppercase tracking-wide text-muted-foreground">
                Probability
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={stage.probability}
                  onChange={(event) => setStageDrafts((stages) => stages.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, probability: Number(event.target.value) } : item,
                  ))}
                  className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
                />
              </label>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-3 overflow-x-auto pb-2 xl:auto-cols-[minmax(14rem,1fr)] xl:grid-flow-col">
        {filteredStages.map((stage) => (
          <div
            key={stage.id}
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => dragDealId && void moveDeal(dragDealId, stage.id)}
            className="min-w-0 rounded-xl border border-border bg-card"
          >
            <div className="border-b border-border p-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold">{stage.name}</h2>
                <span className="rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground">
                  {stage.probability}%
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {money(stage.valueCents)} - weighted {money(stage.weightedCents)}
              </p>
            </div>
            <div className="space-y-2 p-2">
              {stage.deals.map((deal) => (
                <button
                  key={deal.id}
                  type="button"
                  draggable
                  onDragStart={() => setDragDealId(deal.id)}
                  onClick={() => void openDeal(deal)}
                  className="w-full rounded-lg border border-border bg-background p-3 text-left transition-colors hover:border-accent"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-sm font-semibold">{deal.title}</span>
                    <PanelRightOpen className="size-4 shrink-0 text-muted-foreground" />
                  </div>
                  <p className="mt-2 text-lg font-semibold">{money(deal.valueCents)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {deal.company?.name ?? 'No company'} -{' '}
                    {deal.contact
                      ? `${deal.contact.firstName} ${deal.contact.lastName}`
                      : 'No contact'}
                  </p>
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Panel title="Upcoming tasks" icon={<CalendarClock className="size-4" />}>
          {data.tasks.slice(0, 5).map((task) => (
            <div
              key={task.id}
              className="flex items-center justify-between rounded-md border border-border p-3 text-sm"
            >
              <span>{task.title}</span>
              <span
                className={cn(
                  'text-xs',
                  new Date(task.dueAt) < new Date()
                    ? 'text-destructive'
                    : 'text-muted-foreground',
                )}
              >
                {new Date(task.dueAt).toLocaleDateString()}
              </span>
            </div>
          ))}
        </Panel>
        <Panel title="Recent activity" icon={<TrendingUp className="size-4" />}>
          {data.activities.slice(0, 5).map((activity) => (
            <div key={activity.id} className="rounded-md border border-border p-3 text-sm">
              <span className="font-medium capitalize">{activity.type}</span>
              <p className="mt-1 text-muted-foreground">{activity.title}</p>
            </div>
          ))}
        </Panel>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Panel title="Email templates" icon={<Plus className="size-4" />}>
          <div className="rounded-md border border-border p-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium">Reusable outreach</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Create templates with {'{{firstName}}'}, {'{{company}}'}, {'{{dealTitle}}'}, and {'{{dealValue}}'} variables.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingTemplateId(null);
                  setTemplateForm(emptyTemplateForm);
                  setTemplateFormOpen((open) => !open);
                }}
                className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-accent-foreground"
              >
                New template
              </button>
            </div>
            {templateFormOpen && (
              <div className="mt-3 space-y-3">
                <input
                  value={templateForm.title}
                  onChange={(event) => setTemplateForm((form) => ({ ...form, title: event.target.value }))}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  placeholder="Template title"
                  aria-label="Template title"
                />
                <input
                  value={templateForm.subject}
                  onChange={(event) => setTemplateForm((form) => ({ ...form, subject: event.target.value }))}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  placeholder="Subject"
                  aria-label="Template subject"
                />
                <textarea
                  value={templateForm.body}
                  onChange={(event) => setTemplateForm((form) => ({ ...form, body: event.target.value }))}
                  className="min-h-28 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  placeholder="Email body"
                  aria-label="Template body"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void saveTemplate()}
                    className="rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-foreground"
                  >
                    {editingTemplateId ? 'Save template' : 'Create template'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTemplateFormOpen(false);
                      setEditingTemplateId(null);
                    }}
                    className="rounded-md border border-border px-3 py-2 text-sm hover:bg-muted"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
          {data.templates.map((template) => (
            <div key={template.id} className="rounded-md border border-border p-3 text-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{template.title}</p>
                  <p className="mt-1 text-muted-foreground">{template.subject}</p>
                </div>
                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    onClick={() => void sendTemplate(template)}
                    className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted"
                  >
                    Send
                  </button>
                  <button
                    type="button"
                    onClick={() => startTemplateEdit(template)}
                    className="rounded-md border border-border p-1.5 hover:bg-muted"
                    aria-label={`Edit ${template.title}`}
                  >
                    <Pencil className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteTemplate(template.id)}
                    className="rounded-md border border-border p-1.5 hover:bg-muted"
                    aria-label={`Delete ${template.title}`}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Variables: {'{{firstName}}'}, {'{{company}}'}, {'{{dealTitle}}'}, {'{{dealValue}}'}
              </p>
            </div>
          ))}
          {data.templates.length === 0 && (
            <p className="rounded-md border border-border p-3 text-sm text-muted-foreground">
              No templates yet. Use the email template API to add reusable outreach.
            </p>
          )}
        </Panel>
        <Panel title="Email tracking" icon={<TrendingUp className="size-4" />}>
          {data.emailEvents.slice(0, 5).map((event) => (
            <div key={event.id} className="rounded-md border border-border p-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium">{event.subject}</span>
                <span className="rounded-full bg-muted px-2 py-1 text-xs uppercase text-muted-foreground">
                  {event.openedAt ? 'opened' : event.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Sent {new Date(event.sentAt).toLocaleString()}
              </p>
            </div>
          ))}
          {data.emailEvents.length === 0 && (
            <p className="rounded-md border border-border p-3 text-sm text-muted-foreground">
              Sent emails appear here with open tracking.
            </p>
          )}
        </Panel>
      </section>

      {selectedDeal && (
        <aside className="fixed inset-y-0 right-0 z-50 w-full max-w-md border-l border-border bg-background p-5 shadow-xl">
          <button
            type="button"
            onClick={() => setSelectedDeal(null)}
            className="mb-6 rounded-md border border-border px-3 py-2 text-sm hover:bg-muted"
          >
            Close
          </button>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Deal detail</p>
          <h2 className="mt-1 font-display text-2xl font-semibold">{selectedDeal.title}</h2>
          <p className="mt-3 text-3xl font-semibold">{money(selectedDeal.valueCents)}</p>
          <dl className="mt-6 space-y-3 text-sm">
            <Row label="Company" value={selectedDeal.company?.name ?? 'Unassigned'} />
            <Row
              label="Contact"
              value={
                selectedDeal.contact
                  ? `${selectedDeal.contact.firstName} ${selectedDeal.contact.lastName}`
                  : 'Unassigned'
              }
            />
            <Row
              label="Expected close"
              value={
                selectedDeal.expectedCloseDate
                  ? new Date(selectedDeal.expectedCloseDate).toLocaleDateString()
                  : 'Not set'
              }
            />
          </dl>
          {selectedDealDetail && (
            <div className="mt-6 space-y-4">
              <DetailList
                title="History"
                items={selectedDealDetail.activities.map((activity) => ({
                  id: activity.id,
                  title: activity.title,
                  meta: `${activity.type} - ${new Date(activity.activityAt).toLocaleDateString()}`,
                }))}
              />
              <DetailList
                title="Follow-ups"
                items={selectedDealDetail.tasks.map((task) => ({
                  id: task.id,
                  title: task.title,
                  meta: `${task.priority} - due ${new Date(task.dueAt).toLocaleDateString()}`,
                }))}
              />
              <DetailList
                title="Emails"
                items={selectedDealDetail.emailEvents.map((event) => ({
                  id: event.id,
                  title: event.subject,
                  meta: event.openedAt ? 'opened' : event.status,
                }))}
              />
            </div>
          )}
          <label className="mt-6 block text-sm font-medium">
            Lost reason
            <select
              value={lostReason}
              onChange={(event) => setLostReason(event.target.value)}
              className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
            >
              <option>No decision</option>
              <option>Budget</option>
              <option>Timing</option>
              <option>Competitor selected</option>
              <option>No fit</option>
            </select>
          </label>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => void markDeal(selectedDeal.id, 'won')}
              className="rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-foreground"
            >
              Mark won
            </button>
            <button
              type="button"
              onClick={() => void markDeal(selectedDeal.id, 'lost')}
              className="rounded-md border border-border px-3 py-2 text-sm hover:bg-muted"
            >
              Mark lost
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}

export function CrmSimplePage({ kind }: { kind: 'contacts' | 'companies' | 'activity' | 'reports' }) {
  const { isLoading: authLoading, isAuthenticated, fetchWithAuth } = useAuth();
  const [data, setData] = useState<unknown>(null);
  const [importCsv, setImportCsv] = useState('First Name,Last Name,Email,Company,Role,Tags\nAda,Lovelace,ada@example.com,Analytical Engines,Buyer,enterprise|priority');
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [selectedContactDetail, setSelectedContactDetail] = useState<ContactDetail | null>(null);
  const [contactFormOpen, setContactFormOpen] = useState(false);
  const [editingContactId, setEditingContactId] = useState<string | null>(null);
  const [contactForm, setContactForm] = useState(emptyContactForm);
  const [companyFormOpen, setCompanyFormOpen] = useState(false);
  const [companyForm, setCompanyForm] = useState(emptyCompanyForm);
  const [activityFormOpen, setActivityFormOpen] = useState(false);
  const [activityForm, setActivityForm] = useState(emptyActivityForm);
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [taskForm, setTaskForm] = useState(emptyTaskForm);

  const loadSimplePage = useCallback(async () => {
    if (kind === 'contacts') {
      const [contactsResponse, companiesResponse] = await Promise.all([
        fetchWithAuth('/api/crm/contacts'),
        fetchWithAuth('/api/crm/companies'),
      ]);
      if (!contactsResponse.ok || !companiesResponse.ok) {
        toast.error('Could not load CRM contacts or companies');
        return;
      }
      const [contactsPayload, companiesPayload] = await Promise.all([
        contactsResponse.json(),
        companiesResponse.json(),
      ]);
      setData({
        contacts: contactsPayload.data as Contact[],
        companies: companiesPayload.data as Company[],
      } satisfies ContactsPageData);
      return;
    }

    const endpoint = kind === 'activity' ? '/api/crm/calendar' : `/api/crm/${kind}`;
    const response = await fetchWithAuth(endpoint);
    if (!response.ok) {
      toast.error(`Could not load ${kind}`);
      return;
    }
    const payload = await response.json();
    setData(payload.data);
  }, [fetchWithAuth, kind]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- auth-gated async fetch hydrates the CRM page after session cookies are available.
    void loadSimplePage();
  }, [authLoading, isAuthenticated, loadSimplePage]);

  async function runImport(dryRun: boolean) {
    const response = await fetchWithAuth('/api/crm/contacts/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ csv: importCsv, dryRun }),
    });
    if (!response.ok) {
      toast.error('Could not process contact import');
      return;
    }
    const payload = await response.json();
    setImportResult(payload.data as ImportResult);
    if (!dryRun) {
      toast.success(`Imported ${(payload.data as ImportResult).imported ?? 0} contacts`);
      await loadSimplePage();
    }
  }

  async function openContactDetail(contactId: string) {
    const response = await fetchWithAuth(`/api/crm/contacts/${contactId}`);
    if (!response.ok) {
      toast.error('Could not load contact detail');
      return;
    }
    const payload = await response.json();
    setSelectedContactDetail(payload.data as ContactDetail);
  }

  function startContactEdit(contact: Contact) {
    setEditingContactId(contact.id);
    setContactForm({
      companyId: contact.companyId ?? '',
      firstName: contact.firstName,
      lastName: contact.lastName,
      email: contact.email,
      phone: contact.phone ?? '',
      role: contact.role ?? '',
      tags: contact.tags.join(', '),
      notes: contact.notes ?? '',
    });
    setContactFormOpen(true);
  }

  async function saveContact() {
    const body = {
      firstName: contactForm.firstName,
      lastName: contactForm.lastName,
      email: contactForm.email,
      companyId: contactForm.companyId || null,
      phone: contactForm.phone || null,
      role: contactForm.role || null,
      tags: contactForm.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      notes: contactForm.notes || null,
    };
    const response = await fetchWithAuth(
      editingContactId ? `/api/crm/contacts/${editingContactId}` : '/api/crm/contacts',
      {
        method: editingContactId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      },
    );
    if (!response.ok) {
      toast.error('Could not save contact');
      return;
    }
    toast.success(editingContactId ? 'Contact updated' : 'Contact created');
    setContactForm(emptyContactForm);
    setEditingContactId(null);
    setContactFormOpen(false);
    await loadSimplePage();
  }

  async function createCompanyFromForm() {
    const response = await fetchWithAuth('/api/crm/companies', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(companyForm),
    });
    if (!response.ok) {
      toast.error('Could not create company');
      return;
    }
    toast.success('Company created');
    setCompanyForm(emptyCompanyForm);
    setCompanyFormOpen(false);
    await loadSimplePage();
  }

  async function createCalendarRecord(kindValue: 'activity' | 'task') {
    const durationMinutes = activityForm.durationMinutes
      ? Math.trunc(Number(activityForm.durationMinutes))
      : null;
    const body = kindValue === 'activity'
      ? {
          kind: 'activity',
          ...activityForm,
          activityAt: datetimeLocalToIso(activityForm.activityAt),
          contactId: activityForm.contactId || null,
          dealId: activityForm.dealId || null,
          durationMinutes,
        }
      : {
          kind: 'task',
          ...taskForm,
          dueAt: datetimeLocalToIso(taskForm.dueAt),
          contactId: taskForm.contactId || null,
          dealId: taskForm.dealId || null,
        };
    const response = await fetchWithAuth('/api/crm/calendar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      toast.error(kindValue === 'activity' ? 'Could not log activity' : 'Could not create follow-up');
      return;
    }
    toast.success(kindValue === 'activity' ? 'Activity logged' : 'Follow-up created');
    setActivityForm(emptyActivityForm);
    setTaskForm(emptyTaskForm);
    setActivityFormOpen(false);
    setTaskFormOpen(false);
    await loadSimplePage();
  }

  async function completeTask(taskId: string) {
    const response = await fetchWithAuth(`/api/crm/tasks/${taskId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'done' }),
    });
    if (!response.ok) {
      toast.error('Could not complete follow-up');
      return;
    }
    toast.success('Follow-up completed');
    await loadSimplePage();
  }

  const title = kind === 'activity' ? 'Activity calendar' : `${kind[0]!.toUpperCase()}${kind.slice(1)}`;
  const contactsPageData = kind === 'contacts' && data ? data as ContactsPageData : null;
  const contactCompanies = contactsPageData?.companies ?? [];
  const activityPageData = kind === 'activity' && data ? data as ActivityPageData : null;
  const activityContacts = activityPageData?.contacts ?? [];
  const activityDeals = activityPageData?.deals ?? [];

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Dealfen CRM</p>
          <h1 className="font-display text-3xl font-semibold">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            {pageDescription(kind)}
          </p>
        </div>
        {kind === 'contacts' && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setEditingContactId(null);
                setContactForm(emptyContactForm);
                setContactFormOpen((open) => !open);
              }}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-accent px-3 text-sm font-medium text-accent-foreground"
            >
              <Plus className="size-4" />
              New contact
            </button>
            <a
              href="/api/crm/contacts?format=csv"
              download
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted"
            >
              <Download className="size-4" />
              Export CSV
            </a>
          </div>
        )}
        {kind === 'companies' && (
          <button
            type="button"
            onClick={() => setCompanyFormOpen((open) => !open)}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-accent px-3 text-sm font-medium text-accent-foreground"
          >
            <Plus className="size-4" />
            New company
          </button>
        )}
        {kind === 'activity' && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActivityFormOpen((open) => !open)}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-accent px-3 text-sm font-medium text-accent-foreground"
            >
              <Plus className="size-4" />
              Log activity
            </button>
            <button
              type="button"
              onClick={() => setTaskFormOpen((open) => !open)}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted"
            >
              <CalendarClock className="size-4" />
              New follow-up
            </button>
          </div>
        )}
        {kind === 'reports' && (
          <a
            href="/api/crm/reports?format=csv"
            download
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted"
          >
            <Download className="size-4" />
            Export CSV
          </a>
        )}
      </header>
      {kind === 'contacts' && contactFormOpen && (
        <section className="rounded-xl border border-border bg-card p-4">
          <h2 className="font-display font-semibold">{editingContactId ? 'Edit contact' : 'Create contact'}</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            <label className="text-sm font-medium">
              Company
              <select
                value={contactForm.companyId}
                onChange={(event) => setContactForm((form) => ({ ...form, companyId: event.target.value }))}
                className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              >
                <option value="">Unassigned</option>
                {contactCompanies.map((company) => (
                  <option key={company.id} value={company.id}>{company.name}</option>
                ))}
              </select>
            </label>
            {(['firstName', 'lastName', 'email', 'phone', 'role', 'tags'] as const).map((field) => (
              <label key={field} className="text-sm font-medium">
                {labelFor(field)}
                <input
                  type={field === 'email' ? 'email' : 'text'}
                  value={contactForm[field]}
                  onChange={(event) => setContactForm((form) => ({ ...form, [field]: event.target.value }))}
                  className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                />
              </label>
            ))}
            <label className="md:col-span-2 xl:col-span-3 text-sm font-medium">
              Notes
              <textarea
                value={contactForm.notes}
                onChange={(event) => setContactForm((form) => ({ ...form, notes: event.target.value }))}
                className="mt-2 min-h-24 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void saveContact()}
              className="rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-foreground"
            >
              {editingContactId ? 'Save contact' : 'Create contact'}
            </button>
            <button
              type="button"
              onClick={() => {
                setContactFormOpen(false);
                setEditingContactId(null);
              }}
              className="rounded-md border border-border px-3 py-2 text-sm hover:bg-muted"
            >
              Cancel
            </button>
          </div>
        </section>
      )}
      {kind === 'companies' && companyFormOpen && (
        <section className="rounded-xl border border-border bg-card p-4">
          <h2 className="font-display font-semibold">Create company</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {(['name', 'domain', 'industry'] as const).map((field) => (
              <label key={field} className="text-sm font-medium">
                {labelFor(field)}
                <input
                  value={companyForm[field]}
                  onChange={(event) => setCompanyForm((form) => ({ ...form, [field]: event.target.value }))}
                  className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                />
              </label>
            ))}
            <label className="md:col-span-2 text-sm font-medium">
              Notes
              <textarea
                value={companyForm.notes}
                onChange={(event) => setCompanyForm((form) => ({ ...form, notes: event.target.value }))}
                className="mt-2 min-h-24 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
          </div>
          <button
            type="button"
            onClick={() => void createCompanyFromForm()}
            className="mt-4 rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-foreground"
          >
            Create company
          </button>
        </section>
      )}
      {kind === 'activity' && (activityFormOpen || taskFormOpen) && (
        <section className="grid gap-4 lg:grid-cols-2">
          {activityFormOpen && (
            <div className="rounded-xl border border-border bg-card p-4">
              <h2 className="font-display font-semibold">Log activity</h2>
              <div className="mt-4 grid gap-3">
                <label className="text-sm font-medium">
                  Contact
                  <select
                    value={activityForm.contactId}
                    onChange={(event) => setActivityForm((form) => ({ ...form, contactId: event.target.value }))}
                    className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  >
                    <option value="">No contact</option>
                    {activityContacts.map((contact) => (
                      <option key={contact.id} value={contact.id}>
                        {contact.firstName} {contact.lastName}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm font-medium">
                  Deal
                  <select
                    value={activityForm.dealId}
                    onChange={(event) => setActivityForm((form) => ({ ...form, dealId: event.target.value }))}
                    className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  >
                    <option value="">No deal</option>
                    {activityDeals.map((deal) => (
                      <option key={deal.id} value={deal.id}>{deal.title}</option>
                    ))}
                  </select>
                </label>
                <label className="text-sm font-medium">
                  Type
                  <select
                    value={activityForm.type}
                    onChange={(event) => setActivityForm((form) => ({ ...form, type: event.target.value }))}
                    className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  >
                    <option value="call">Call</option>
                    <option value="email">Email</option>
                    <option value="meeting">Meeting</option>
                    <option value="note">Note</option>
                  </select>
                </label>
                <label className="text-sm font-medium">
                  Title
                  <input
                    value={activityForm.title}
                    onChange={(event) => setActivityForm((form) => ({ ...form, title: event.target.value }))}
                    className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  />
                </label>
                <label className="text-sm font-medium">
                  Activity time
                  <input
                    type="datetime-local"
                    value={activityForm.activityAt}
                    onChange={(event) => setActivityForm((form) => ({ ...form, activityAt: event.target.value }))}
                    className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  />
                </label>
                <label className="text-sm font-medium">
                  Duration minutes
                  <input
                    type="number"
                    min="0"
                    max="1440"
                    value={activityForm.durationMinutes}
                    onChange={(event) => setActivityForm((form) => ({ ...form, durationMinutes: event.target.value }))}
                    className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  />
                </label>
                <label className="text-sm font-medium">
                  Notes
                  <textarea
                    value={activityForm.notes}
                    onChange={(event) => setActivityForm((form) => ({ ...form, notes: event.target.value }))}
                    className="mt-2 min-h-24 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={() => void createCalendarRecord('activity')}
                className="mt-4 rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-foreground"
              >
                Save activity
              </button>
            </div>
          )}
          {taskFormOpen && (
            <div className="rounded-xl border border-border bg-card p-4">
              <h2 className="font-display font-semibold">Create follow-up</h2>
              <div className="mt-4 grid gap-3">
                <label className="text-sm font-medium">
                  Contact
                  <select
                    value={taskForm.contactId}
                    onChange={(event) => setTaskForm((form) => ({ ...form, contactId: event.target.value }))}
                    className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  >
                    <option value="">No contact</option>
                    {activityContacts.map((contact) => (
                      <option key={contact.id} value={contact.id}>
                        {contact.firstName} {contact.lastName}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm font-medium">
                  Deal
                  <select
                    value={taskForm.dealId}
                    onChange={(event) => setTaskForm((form) => ({ ...form, dealId: event.target.value }))}
                    className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  >
                    <option value="">No deal</option>
                    {activityDeals.map((deal) => (
                      <option key={deal.id} value={deal.id}>{deal.title}</option>
                    ))}
                  </select>
                </label>
                <label className="text-sm font-medium">
                  Title
                  <input
                    value={taskForm.title}
                    onChange={(event) => setTaskForm((form) => ({ ...form, title: event.target.value }))}
                    className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  />
                </label>
                <label className="text-sm font-medium">
                  Due date
                  <input
                    type="datetime-local"
                    value={taskForm.dueAt}
                    onChange={(event) => setTaskForm((form) => ({ ...form, dueAt: event.target.value }))}
                    className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  />
                </label>
                <label className="text-sm font-medium">
                  Priority
                  <select
                    value={taskForm.priority}
                    onChange={(event) => setTaskForm((form) => ({ ...form, priority: event.target.value }))}
                    className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                  </select>
                </label>
              </div>
              <button
                type="button"
                onClick={() => void createCalendarRecord('task')}
                className="mt-4 rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-foreground"
              >
                Create follow-up
              </button>
            </div>
          )}
        </section>
      )}
      {kind === 'contacts' && (
        <section className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2">
            <Upload className="size-4 text-accent" />
            <h2 className="font-display font-semibold">CSV import with field mapping</h2>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Paste a CRM export, preview mapped rows, then import valid contacts and linked companies.
          </p>
          <textarea
            value={importCsv}
            onChange={(event) => setImportCsv(event.target.value)}
            className="mt-3 min-h-28 w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-xs text-foreground"
            aria-label="Contact import CSV"
          />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void runImport(true)}
              className="rounded-md border border-border px-3 py-2 text-sm font-medium hover:bg-muted"
            >
              Preview import
            </button>
            <button
              type="button"
              onClick={() => void runImport(false)}
              className="rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-foreground"
            >
              Import valid rows
            </button>
            {importResult && (
              <span className="text-sm text-muted-foreground">
                {(importResult.accepted ?? importResult.imported ?? 0)} accepted / {importResult.rejected} rejected
              </span>
            )}
          </div>
        </section>
      )}
      {renderSimplePage(kind, data, openContactDetail, startContactEdit, completeTask)}
      {selectedContactDetail && (
        <aside className="fixed inset-y-0 right-0 z-50 w-full max-w-md overflow-y-auto border-l border-border bg-background p-5 shadow-xl">
          <button
            type="button"
            onClick={() => setSelectedContactDetail(null)}
            className="mb-6 rounded-md border border-border px-3 py-2 text-sm hover:bg-muted"
          >
            Close
          </button>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Contact detail</p>
          <h2 className="mt-1 font-display text-2xl font-semibold">
            {selectedContactDetail.contact.firstName} {selectedContactDetail.contact.lastName}
          </h2>
          <dl className="mt-6 space-y-3 text-sm">
            <Row label="Company" value={selectedContactDetail.company?.name ?? 'Unassigned'} />
            <Row label="Email" value={selectedContactDetail.contact.email} />
            <Row label="Phone" value={selectedContactDetail.contact.phone ?? 'Not set'} />
            <Row label="Role" value={selectedContactDetail.contact.role ?? 'Stakeholder'} />
          </dl>
          <div className="mt-6 space-y-4">
            <DetailList
              title="Deals"
              items={selectedContactDetail.deals.map((deal) => ({
                id: deal.id,
                title: deal.title,
                meta: `${money(deal.valueCents)} - ${deal.status}`,
              }))}
            />
            <DetailList
              title="Activity"
              items={selectedContactDetail.activities.map((activity) => ({
                id: activity.id,
                title: activity.title,
                meta: `${activity.type} - ${new Date(activity.activityAt).toLocaleDateString()}`,
              }))}
            />
            <DetailList
              title="Emails"
              items={selectedContactDetail.emailEvents.map((event) => ({
                id: event.id,
                title: event.subject,
                meta: event.openedAt ? 'opened' : event.status,
              }))}
            />
          </div>
        </aside>
      )}
    </div>
  );
}

function LoadingPanel() {
  return (
    <div className="grid min-h-[70vh] place-items-center rounded-xl border border-border bg-card">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
    </div>
  );
}

function Metric({ label, value, context }: { label: string; value: string; context: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{context}</p>
    </div>
  );
}

function Panel({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="mb-3 flex items-center gap-2 font-display font-semibold">
        {icon}
        {title}
      </div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-border pb-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  );
}

function DetailList({ title, items }: { title: string; items: Array<{ id: string; title: string; meta: string }> }) {
  return (
    <section>
      <h3 className="text-xs uppercase tracking-wide text-muted-foreground">{title}</h3>
      <div className="mt-2 space-y-2">
        {items.map((item) => (
          <div key={item.id} className="rounded-md border border-border p-3 text-sm">
            <p className="font-medium">{item.title}</p>
            <p className="mt-1 text-xs text-muted-foreground">{item.meta}</p>
          </div>
        ))}
        {items.length === 0 && (
          <p className="rounded-md border border-dashed border-border p-3 text-sm text-muted-foreground">
            No records yet.
          </p>
        )}
      </div>
    </section>
  );
}

function pageDescription(kind: 'contacts' | 'companies' | 'activity' | 'reports') {
  const descriptions = {
    contacts: 'Everyone you sell to, with their role, company and tags.',
    companies: 'The businesses behind your deals, with their industry and status.',
    activity: 'Calls, emails and meetings, with the follow-ups still to do.',
    reports: 'What is in the pipeline, what each stage is worth and what is likely to close.',
  };
  return descriptions[kind];
}

function renderSimplePage(
  kind: 'contacts' | 'companies' | 'activity' | 'reports',
  data: unknown,
  openContactDetail: (contactId: string) => void | Promise<void>,
  startContactEdit: (contact: Contact) => void,
  completeTask: (taskId: string) => void | Promise<void>,
) {
  if (!data) return <LoadingPanel />;

  if (kind === 'contacts') {
    const contactsData = data as ContactsPageData;
    return (
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {contactsData.contacts.map((contact) => (
          <article key={contact.id} className="rounded-xl border border-border bg-card p-4">
            <p className="font-display text-lg font-semibold">
              {contact.firstName} {contact.lastName}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {contact.role ?? 'Stakeholder'} - {contact.email}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {contact.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground">
                  {tag}
                </span>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void openContactDetail(contact.id)}
                className="rounded-md border border-border px-3 py-2 text-sm font-medium hover:bg-muted"
              >
                Open detail
              </button>
              <button
                type="button"
                onClick={() => startContactEdit(contact)}
                className="rounded-md border border-border px-3 py-2 text-sm font-medium hover:bg-muted"
              >
                Edit
              </button>
            </div>
          </article>
        ))}
      </div>
    );
  }

  if (kind === 'companies') {
    return (
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {(data as Company[]).map((company) => (
          <article key={company.id} className="rounded-xl border border-border bg-card p-4">
            <p className="font-display text-lg font-semibold">{company.name}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {company.domain ?? 'No domain'} - {company.industry ?? 'Uncategorised'}
            </p>
          </article>
        ))}
      </div>
    );
  }

  if (kind === 'activity') {
    const activityData = data as ActivityPageData;
    return (
      <div className="space-y-3">
        {activityData.tasks.map((task) => (
          <article key={task.id} className="rounded-xl border border-border bg-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-display text-lg font-semibold">{task.title}</p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-muted px-2 py-1 text-xs uppercase text-muted-foreground">
                  {task.priority}
                </span>
                {task.status !== 'done' && (
                  <button
                    type="button"
                    onClick={() => void completeTask(task.id)}
                    className="rounded-md border border-border px-2 py-1 text-xs font-medium hover:bg-muted"
                  >
                    Mark done
                  </button>
                )}
              </div>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Task - due {new Date(task.dueAt).toLocaleDateString()} - {task.status}
            </p>
          </article>
        ))}
        {activityData.activities.map((activity) => (
          <article key={activity.id} className="rounded-xl border border-border bg-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-display text-lg font-semibold">{activity.title}</p>
              <span className="rounded-full bg-muted px-2 py-1 text-xs uppercase text-muted-foreground">
                {activity.type}
              </span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {new Date(activity.activityAt).toLocaleString()} -{' '}
              {activity.deal?.title ?? 'No deal'} -{' '}
              {activity.contact
                ? `${activity.contact.firstName} ${activity.contact.lastName}`
                : 'No contact'}
            </p>
          </article>
        ))}
      </div>
    );
  }

  const report = data as ReportData;
  return (
    <div className="space-y-4">
      <section className="grid gap-3 md:grid-cols-4">
        <Metric
          label="Open pipeline"
          value={money(report.metrics.totalPipelineCents)}
          context={plural(report.metrics.openDeals, 'open deal')}
        />
        <Metric
          label="Weighted forecast"
          value={money(report.metrics.weightedForecastCents)}
          context="Value times stage probability"
        />
        <Metric
          label="Won revenue"
          value={money(report.metrics.wonRevenueCents)}
          context={`${report.metrics.conversionRate}% of deals won`}
        />
        <Metric
          label="Average deal"
          value={money(report.metrics.avgDealSizeCents)}
          context="Current pipeline"
        />
      </section>
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {report.byStage.map((stage) => (
          <div
            key={stage.id}
            className="grid gap-2 border-b border-border p-4 last:border-b-0 md:grid-cols-[1fr_auto_auto] md:items-center"
          >
            <div>
              <p className="font-display font-semibold">{stage.name}</p>
              <p className="text-sm text-muted-foreground">
                {plural(stage.dealCount, 'open deal')} - {stage.probability}% probability
              </p>
            </div>
            <p className="text-sm text-muted-foreground">{money(stage.valueCents)} gross</p>
            <p className="font-semibold">{money(stage.weightedCents)} weighted</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function labelFor(value: string) {
  return value
    .replace(/Id$/, '')
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (letter) => letter.toUpperCase());
}

function plural(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}

function money(cents: number) {
  return new Intl.NumberFormat('en-US', {
    currency: 'USD',
    maximumFractionDigits: 0,
    style: 'currency',
  }).format(cents / 100);
}
