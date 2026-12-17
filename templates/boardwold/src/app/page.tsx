import Link from 'next/link';
import {
  ArrowRight,
  History,
  KanbanSquare,
  ListChecks,
  MessageSquare,
  Network,
  Table2,
  TimerReset,
  UsersRound,
} from 'lucide-react';

import { Footer } from '@/components/landing/footer';
import { MarketingHeader } from '@/components/landing/marketing-header';
import { SmoothScroll } from '@/components/layout/smooth-scroll';

const boardColumns = [
  {
    label: 'Now',
    count: '3',
    tasks: ['Proofread the launch page', 'Test the sign-up form', 'Book the photographer'],
  },
  {
    label: 'Next',
    count: '3',
    tasks: ['Update the help pages', 'Demo for partners', 'Welcome email'],
  },
  {
    label: 'Blocked',
    count: '2',
    tasks: ['Waiting for new logo', 'Price list sign-off'],
  },
];

const views = [
  { icon: ListChecks, label: 'List', detail: 'Work through it in order' },
  { icon: KanbanSquare, label: 'Kanban', detail: 'Drag from column to column' },
  { icon: Table2, label: 'Table', detail: 'Compare dates and owners' },
  { icon: History, label: 'Activity', detail: 'Who changed what, and when' },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SmoothScroll />
      <MarketingHeader isLanding />

      <main id="main-content" tabIndex={-1} className="flex-1">
        <section className="relative overflow-hidden border-b border-border">
          <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl gap-4 px-6 py-12 lg:grid-cols-12 lg:px-8 lg:py-16">
            <div className="rounded-lg border border-border bg-card p-6 lg:col-span-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-muted-foreground">
                <Network className="h-4 w-4 text-primary" />
                Project boards for small teams
              </div>
              <h1 className="mt-8 text-5xl font-semibold leading-[0.95] tracking-normal text-foreground md:text-7xl">
                See what everyone is working on.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
                Boardwold puts your tasks, files and conversations on one board, so the plan and the work never drift apart.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm"
                >
                  Sign in
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center rounded-md border border-border bg-background px-5 py-3 text-sm font-semibold text-foreground"
                >
                  Open the board
                </Link>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-4 shadow-sm lg:col-span-7 lg:row-span-2">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase text-muted-foreground">Release board</p>
                    <h2 className="text-xl font-semibold text-foreground">Spring launch</h2>
                  </div>
                  <div className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                    9 tasks left
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  {boardColumns.map((column) => (
                    <div key={column.label} className="rounded-lg border border-border bg-background p-3">
                      <div className="mb-3 flex items-center justify-between text-sm">
                        <span className="font-semibold text-foreground">{column.label}</span>
                        <span className="text-muted-foreground">{column.count}</span>
                      </div>
                      <div className="space-y-3">
                        {column.tasks.map((task) => (
                          <div key={task} className="rounded-md border border-border bg-card p-3 text-sm text-foreground">
                            {task}
                            <div className="mt-3 h-1.5 rounded-full bg-muted">
                              <div className="h-1.5 w-2/3 rounded-full bg-primary" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            <div className="grid gap-4 lg:col-span-5 lg:grid-cols-2">
              <div className="rounded-lg border border-border bg-primary p-5 text-primary-foreground shadow-sm">
                <TimerReset className="mb-8 h-6 w-6" />
                <div className="text-4xl font-semibold">3 views</div>
                <p className="mt-2 text-sm opacity-90">of the same work: board, list or table.</p>
              </div>

              <div className="rounded-lg border border-border bg-card p-5">
                <div className="mb-4 flex items-center gap-3">
                  <MessageSquare className="h-5 w-5 text-primary" />
                  <span className="text-sm font-semibold text-foreground">Everything on the task</span>
                </div>
                <p className="text-sm leading-6 text-muted-foreground">
                  Comments, checklists, files, owners and due dates sit together, so nobody has to ask for the latest version.
                </p>
              </div>
            </div>

            <div id="features" className="scroll-mt-20 grid gap-3 sm:grid-cols-4 lg:col-span-12">
              {views.map((view) => (
                <div key={view.label} className="rounded-lg border border-border bg-card p-4">
                  <view.icon className="mb-4 h-5 w-5 text-primary" />
                  <div className="text-sm font-semibold text-foreground">{view.label}</div>
                  <div className="text-xs text-muted-foreground">{view.detail}</div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-12">
              <div className="grid gap-4 rounded-lg border border-border bg-card p-4 md:grid-cols-3">
                <div className="rounded-md bg-background p-4">
                  <UsersRound className="mb-3 h-5 w-5 text-primary" />
                  <p className="text-sm font-semibold text-foreground">Set your own limits</p>
                  <p className="mt-2 text-sm text-muted-foreground">Cap how many tasks a column can hold before it fills up.</p>
                </div>
                <div className="rounded-md bg-background p-4">
                  <History className="mb-3 h-5 w-5 text-primary" />
                  <p className="text-sm font-semibold text-foreground">A history you can check</p>
                  <p className="mt-2 text-sm text-muted-foreground">Every move, comment and change of owner is recorded.</p>
                </div>
                <div className="rounded-md bg-background p-4">
                  <KanbanSquare className="mb-3 h-5 w-5 text-primary" />
                  <p className="text-sm font-semibold text-foreground">Add tasks quickly</p>
                  <p className="mt-2 text-sm text-muted-foreground">Type a title, press Enter and carry on.</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
