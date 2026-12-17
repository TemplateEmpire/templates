import Link from 'next/link';
import {
  MessageSquare,
  ArrowRight,
  Bot,
  Download,
  PencilLine,
  PanelLeft,
  Plus,
  Coins,
} from 'lucide-react';

import { Footer } from '@/components/landing/footer';
import { MarketingHeader } from '@/components/landing/marketing-header';
import { SmoothScroll } from '@/components/layout/smooth-scroll';

const conversations = ['Plan the spring newsletter', 'Reply to a late delivery', 'Review the booking form'];

const settings = [
  { label: 'Model', detail: 'Claude, GPT or sample replies' },
  { label: 'Instructions', detail: 'Set the tone once' },
  { label: 'Reply limit', detail: 'Keep answers short' },
  { label: 'Pin', detail: 'Keep it at the top' },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SmoothScroll />
      <MarketingHeader isLanding />

      <main id="main-content" tabIndex={-1} className="flex-1">
        <section className="overflow-hidden border-b border-border">
          <div className="mx-auto max-w-7xl px-6 py-12 lg:min-h-[calc(100vh-4rem)] lg:px-8 lg:py-16">
            <div className="mb-6 grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <div className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-muted-foreground">
                  <Bot className="h-4 w-4 text-primary" />
                  An AI assistant you host yourself
                </div>
                <h1 className="mt-6 max-w-5xl text-5xl font-semibold leading-[0.95] tracking-normal text-foreground md:text-7xl">
                  One place for every AI conversation.
                </h1>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm"
                >
                  Sign in
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center rounded-md border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground"
                >
                  Open the assistant
                </Link>
              </div>
            </div>

            <div id="features" className="scroll-mt-20 rounded-lg border border-border bg-card p-4 shadow-sm">
              <div className="grid min-h-[34rem] gap-4 lg:grid-cols-[18rem_1fr]">
                <aside className="rounded-lg border border-border bg-background p-4">
                  <div className="mb-5 flex items-center gap-2">
                    <PanelLeft className="h-5 w-5 text-primary" />
                    <span className="text-sm font-semibold text-foreground">Your conversations</span>
                  </div>
                  <div className="space-y-3">
                    {conversations.map((title, index) => (
                      <div key={title} className="rounded-md border border-border bg-card p-3">
                        <p className="text-xs font-semibold text-muted-foreground">{index === 0 ? 'Pinned' : 'Saved'}</p>
                        <p className="mt-1 text-sm font-medium text-foreground">{title}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground">
                    <Plus className="h-4 w-4" />
                    New conversation
                  </div>
                </aside>

                <div className="grid gap-4">
                  <div className="rounded-lg border border-border bg-background p-5">
                    <div className="mb-5 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase text-muted-foreground">Open conversation</p>
                        <h2 className="text-2xl font-semibold text-foreground">Plan the spring newsletter</h2>
                      </div>
                      <MessageSquare className="h-6 w-6 text-primary" />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-4">
                      {settings.map((item) => (
                        <div key={item.label} className="rounded-md border border-border bg-card p-4">
                          <div className="mb-6 h-2 rounded-full bg-primary" />
                          <p className="text-sm font-semibold text-foreground">{item.label}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{item.detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-[1fr_0.8fr]">
                    <div className="rounded-lg border border-border bg-background p-5">
                      <PencilLine className="mb-5 h-6 w-6 text-primary" />
                      <p className="text-sm font-semibold text-foreground">Change your mind</p>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        Edit a message and the conversation picks up from there. Or ask for another answer to the same question.
                      </p>
                    </div>
                    <div className="rounded-lg border border-border bg-primary p-5 text-primary-foreground">
                      <Coins className="mb-8 h-6 w-6" />
                      <div className="text-4xl font-semibold">Costs</div>
                      <p className="mt-2 text-sm opacity-90">See tokens and estimated spend for every conversation, with a monthly limit for each person.</p>
                    </div>
                  </div>

                  <div className="rounded-lg border border-border bg-background p-5">
                    <div className="mb-3 flex items-center gap-2">
                      <Download className="h-5 w-5 text-primary" />
                      <span className="text-sm font-semibold text-foreground">Yours to keep</span>
                    </div>
                    <div className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-3">
                      <span className="rounded-md bg-card p-3">Copy any reply</span>
                      <span className="rounded-md bg-card p-3">Save prompts you reuse</span>
                      <span className="rounded-md bg-card p-3">Export as a file</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-5 max-w-3xl text-lg leading-8 text-muted-foreground">
              Bring your own OpenAI or Anthropic key. It stays on your server, and you can try everything with sample replies before you add one.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
