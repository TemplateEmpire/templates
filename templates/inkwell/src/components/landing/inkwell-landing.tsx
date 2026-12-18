import Link from 'next/link';
import {
  Activity,
  BarChart3,
  CalendarClock,
  FileText,
  Globe2,
  ImageIcon,
  Layers3,
  MessageSquareText,
  Radio,
  Rss,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';

const treeItems = [
  { label: 'Home', status: 'Published' },
  { label: 'Field Notes', status: 'Scheduled' },
  { label: 'Editorial Systems', status: 'Draft' },
  { label: 'Categories', status: '12 terms' },
];

const workflowSteps = [
  {
    title: 'Draft with structure',
    body: 'Markdown, metadata, category, tags, and featured image sit in one calm editorial surface.',
  },
  {
    title: 'Preview every channel',
    body: 'Check the public article, social card, RSS payload, and static page fit before publishing.',
  },
  {
    title: 'Publish with evidence',
    body: 'Schedule, archive, revise, moderate comments, and track views without leaving the CMS.',
  },
];

const deliveryChannels = [
  { icon: Globe2, label: 'Web article', value: '/blog/editorial-systems' },
  { icon: Smartphone, label: 'Mobile preview', value: 'Reader-safe layout' },
  { icon: Rss, label: 'RSS + sitemap', value: 'Generated on publish' },
  { icon: Radio, label: 'Social card', value: 'OG image + summary' },
];

const featureBands = [
  {
    icon: FileText,
    title: 'Public reader',
    body: 'Blog index, article pages, static pages, reading progress, related content, SEO metadata, RSS, and sitemap.',
  },
  {
    icon: Search,
    title: 'Content organisation',
    body: 'Hierarchical categories, flat tags, generated slugs, reading-time estimates, and search across title and body.',
  },
  {
    icon: MessageSquareText,
    title: 'Comments and moderation',
    body: 'Reader comments with an admin queue for approve, reject, and delete decisions.',
  },
  {
    icon: BarChart3,
    title: 'Editorial analytics',
    body: 'Server-side post view tracking, popular posts, category trends, and content performance views.',
  },
  {
    icon: ImageIcon,
    title: 'Media workflow',
    body: 'Upload, optimise, browse, and reuse images for featured artwork and social previews.',
  },
  {
    icon: ShieldCheck,
    title: 'Compliance scaffold',
    body: 'Legal pages, consent, DSAR export, account deletion, audit log, and secure webhook posture.',
  },
];

const heroParagraph = 'A database-backed Blog/CMS kit with an editorial workspace, public reader pages, media workflow, moderation, analytics, and compliance wiring ready to adapt.';

const metrics = [
  { label: 'Draft states', value: '4' },
  { label: 'Demo posts', value: 'Seeded' },
  { label: 'Compliance pages', value: '6' },
];

const workflowIntro = 'Inkwell keeps the CMS workflow visible: draft state, preview, revisions, scheduling, comments, and analytics all sit around the content rather than hiding behind generic admin screens.';

const readerIntro = 'Blog listing, article pages, static pages, canonical metadata, social cards, RSS, and sitemap generation ship together so you start with a working publication.';

const analyticsIntro = 'Inkwell includes server-side view tracking, popular-posts analytics, category trends, and comment moderation so the editorial loop is visible from day one.';

export function InkwellLanding() {
  return (
    <div className="bg-background text-foreground">
      <HeroStudio />
      <OmnichannelStrip />
      <WorkflowSection />
      <FeatureGrid />
      <ReaderSection />
      <AnalyticsSection />
      <FinalCta />
    </div>
  );
}

function HeroStudio() {
  return (
    <section className="border-b border-border/60 px-6 py-8 sm:px-12 sm:py-14 lg:py-16">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:items-center">
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent/10 px-3 py-1 text-xs font-medium text-accent-text">
            <Sparkles className="h-3.5 w-3.5" />
            Inkwell CMS studio for editorial teams
          </div>
          <h1 className="font-display text-4xl font-semibold leading-[0.98] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
            Publish once. Shape every channel.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground sm:mt-5 sm:text-lg sm:leading-8">
            {heroParagraph}
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:mt-6 sm:flex-row lg:mt-8">
            <Link
              href="/content"
              className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Open CMS studio
            </Link>
            <Link
              href="/blog"
              className="inline-flex items-center justify-center rounded-lg border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              View public reader
            </Link>
          </div>
          <dl className="mt-5 grid max-w-xl grid-cols-3 gap-3 border-y border-border/60 py-3 sm:mt-6 sm:py-4 lg:mt-8 lg:gap-4 lg:py-5">
            {metrics.map((metric) => (
              <Metric key={metric.label} label={metric.label} value={metric.value} />
            ))}
          </dl>
          <MobilePublishingSnapshot />
        </div>

        <div className="hidden lg:block">
          <PublishingDesk />
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground sm:text-xs">{label}</dt>
      <dd className="mt-1 font-display text-2xl font-semibold text-foreground sm:text-3xl">{value}</dd>
    </div>
  );
}

function MobilePublishingSnapshot() {
  return (
    <div className="mt-4 grid gap-2 rounded-lg border border-border bg-card p-3 shadow-lg shadow-black/10 lg:hidden">
      <div className="flex items-center justify-between">
        <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Editorial desk
        </p>
        <span className="rounded-full bg-forest/15 px-2 py-1 text-[0.65rem] font-medium text-forest">
          Scheduled
        </span>
      </div>
      <div className="grid grid-cols-[0.55fr_1fr] gap-2">
        <div className="space-y-2 rounded-lg border border-border bg-background p-2">
          <div className="h-8 rounded-md bg-accent/15" />
          <div className="h-8 rounded-md bg-muted" />
          <div className="h-8 rounded-md bg-muted" />
        </div>
        <div className="rounded-lg border border-border bg-background p-3">
          <p className="font-display text-xl font-semibold leading-tight">
            Designing an editorial system
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <span className="rounded-md border border-border px-2 py-1 text-[0.65rem] text-muted-foreground">
              SEO fields
            </span>
            <span className="rounded-md border border-border px-2 py-1 text-[0.65rem] text-muted-foreground">
              Web preview
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function PublishingDesk() {
  return (
    <div className="rounded-lg border border-border bg-card p-3 shadow-2xl shadow-black/15">
      <div className="grid min-h-[500px] gap-3 lg:grid-cols-[180px_1fr_220px]">
        <aside className="rounded-lg border border-border bg-background/65 p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Content tree
            </p>
            <Layers3 className="h-4 w-4 text-accent-text" />
          </div>
          <div className="mt-5 space-y-2">
            {treeItems.map((item) => (
              <div key={item.label} className="rounded-lg border border-border/70 bg-card px-3 py-2">
                <p className="text-sm font-medium text-foreground">{item.label}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{item.status}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 rounded-lg bg-accent/10 p-3 text-xs leading-5 text-muted-foreground">
            Category: Product thinking
            <br />
            Tags: CMS, workflow, launch
          </div>
        </aside>

        <article className="rounded-lg border border-border bg-background p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-forest/15 px-3 py-1 text-xs font-medium text-forest">
              Scheduled
            </span>
            <span className="rounded-full bg-accent/15 px-3 py-1 text-xs font-medium text-accent-text">
              Featured image selected
            </span>
            <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
              Reading time 6 min
            </span>
          </div>
          <div className="mt-5 border-b border-border pb-4">
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Editor canvas
            </p>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-tight">
              Designing an editorial system that can travel
            </h2>
            <p className="mt-4 max-w-xl leading-7 text-muted-foreground">
              A single structured story should become a web article, search
              snippet, social card, newsletter draft, and RSS item without the
              author touching schema or deployment code.
            </p>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Block label="Hero block" detail="Title, deck, featured media" />
            <Block label="Body section" detail="Markdown with live preview" />
            <Block label="SEO fields" detail="Title, description, canonical" />
            <Block label="Revision" detail="Snapshot saved 4 minutes ago" />
          </div>
        </article>

        <aside className="grid gap-3">
          <PreviewCard title="Web preview" body="Article page with public reader chrome and progress indicator." />
          <PreviewCard title="Social card" body="OG title, description, and optimised image ready." />
          <PreviewCard title="Distribution" body="RSS item, sitemap entry, and related posts refreshed." />
        </aside>
      </div>
    </div>
  );
}

function Block({ label, detail }: { label: string; detail: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <p className="text-sm font-semibold text-foreground">{label}</p>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">{detail}</p>
    </div>
  );
}

function PreviewCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-lg border border-border bg-background p-4">
      <p className="text-sm font-semibold text-foreground">{title}</p>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">{body}</p>
    </div>
  );
}

function OmnichannelStrip() {
  return (
    <section className="border-b border-border/60 px-6 py-12 sm:px-12" id="features">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-text">
              Omnichannel delivery
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              One editorial action, four public surfaces.
            </h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-muted-foreground">
            The marketing story is not a terminal command. It is content moving
            through channels without making editors think about infrastructure.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-4">
          {deliveryChannels.map((channel) => (
            <div key={channel.label} className="rounded-lg border border-border bg-card p-5">
              <channel.icon className="h-5 w-5 text-accent-text" />
              <p className="mt-4 text-sm font-semibold text-foreground">{channel.label}</p>
              <p className="mt-2 text-sm text-muted-foreground">{channel.value}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function WorkflowSection() {
  return (
    <section className="border-b border-border/60 px-6 py-16 sm:px-12">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-text">
            Editor workflow
          </p>
          <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight">
            Built around how editors actually publish.
          </h2>
          <p className="mt-4 max-w-lg leading-7 text-muted-foreground">
            {workflowIntro}
          </p>
        </div>
        <div className="grid gap-4">
          {workflowSteps.map((step, index) => (
            <div key={step.title} className="grid gap-4 rounded-lg border border-border bg-card p-5 sm:grid-cols-[56px_1fr]">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/15 font-display text-xl font-semibold text-accent-text">
                {index + 1}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">{step.title}</h3>
                <p className="mt-2 leading-7 text-muted-foreground">{step.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeatureGrid() {
  return (
    <section className="border-b border-border/60 px-6 py-16 sm:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-text">
            CMS surfaces
          </p>
          <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight">
            The pieces a real content site needs.
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {featureBands.map((feature) => (
            <div key={feature.title} className="rounded-lg border border-border bg-card p-6">
              <feature.icon className="h-5 w-5 text-accent-text" />
              <h3 className="mt-5 text-lg font-semibold text-foreground">{feature.title}</h3>
              <p className="mt-3 leading-7 text-muted-foreground">{feature.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ReaderSection() {
  return (
    <section className="border-b border-border/60 px-6 py-16 sm:px-12">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="rounded-lg border border-border bg-card p-6">
          <div className="rounded-lg border border-border bg-background p-6">
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Public reader</p>
            <h3 className="mt-4 font-display text-4xl font-semibold leading-tight">
              Editorial Systems for Teams
            </h3>
            <p className="mt-4 leading-7 text-muted-foreground">
              Seeded posts render through the public reader with metadata,
              featured media, comments, progress, related content, RSS, and
              sitemap support.
            </p>
            <div className="mt-6 h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full w-2/3 rounded-full bg-accent" />
            </div>
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-text">
            Reader and SEO
          </p>
          <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight">
            The public site is part of the CMS, not an afterthought.
          </h2>
          <p className="mt-4 leading-7 text-muted-foreground">
            {readerIntro}
          </p>
        </div>
      </div>
    </section>
  );
}

function AnalyticsSection() {
  return (
    <section className="border-b border-border/60 px-6 py-16 sm:px-12" id="analytics">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-text">
            Analytics and moderation
          </p>
          <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight">
            Know what shipped, what worked, and what needs review.
          </h2>
          <p className="mt-4 leading-7 text-muted-foreground">
            {analyticsIntro}
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <InsightCard icon={Activity} label="Views this week" value="12.8k" />
          <InsightCard icon={MessageSquareText} label="Pending comments" value="18" />
          <InsightCard icon={CalendarClock} label="Scheduled posts" value="4" />
          <InsightCard icon={ImageIcon} label="Media assets" value="126" />
        </div>
      </div>
    </section>
  );
}

function InsightCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Activity;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <Icon className="h-5 w-5 text-accent-text" />
      <p className="mt-5 text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-4xl font-semibold text-foreground">{value}</p>
    </div>
  );
}

function FinalCta() {
  return (
    <section className="px-6 py-16 sm:px-12">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 rounded-lg border border-border bg-card p-8 sm:p-10 lg:flex-row lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-text">
            Ship a real publication
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">
            Start from the CMS studio, not a blank app shell.
          </h2>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/content"
            className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Open CMS studio
          </Link>
          <Link
            href="/api/docs"
            className="inline-flex items-center justify-center rounded-lg border border-border px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
          >
            View API docs
          </Link>
        </div>
      </div>
    </section>
  );
}
