import Link from 'next/link';
import {
  ArrowRight,
  HeartHandshake,
  MessageCircle,
  PanelsTopLeft,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from 'lucide-react';

import { Footer } from '@/components/landing/footer';
import { MarketingHeader } from '@/components/landing/marketing-header';
import { SmoothScroll } from '@/components/layout/smooth-scroll';

const feedPosts = [
  { title: 'Introduce yourself', replies: 12, summary: 'New this month? Tell us what you are working on.' },
  { title: 'Show us your workbench', replies: 8, summary: 'Photos of where you make things, tidy or not.' },
  { title: 'Saturday meet-up', replies: 5, summary: 'Coffee at ten, then a walk if the weather holds.' },
  { title: 'Small wins', replies: 9, summary: 'One thing that went well this week.' },
];

const profileParts = [
  { label: 'Posts', detail: 'Text, photos and links, all in one place.' },
  { label: 'Followers', detail: 'See who reads you.' },
  { label: 'Following', detail: 'Choose whose posts you see.' },
  { label: 'Bookmarks', detail: 'Keep posts for later.' },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SmoothScroll />
      <MarketingHeader isLanding />

      <main id="main-content" tabIndex={-1} className="flex-1">
        <section className="border-b border-border">
          <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 lg:min-h-[calc(100vh-4rem)] lg:grid-cols-[0.85fr_1.15fr] lg:px-8 lg:py-16">
            <div className="flex flex-col justify-center gap-8">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-muted-foreground">
                <HeartHandshake className="h-4 w-4 text-primary" />
                A community of your own
              </div>

              <div className="space-y-6">
                <h1 className="max-w-3xl text-5xl font-semibold leading-[0.98] tracking-normal text-foreground md:text-7xl">
                  A quiet place for your community.
                </h1>
                <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
                  Post, reply and follow the people you care about. No adverts and no algorithm: your home feed is simply the latest from the people you follow.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm"
                >
                  Create account
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center rounded-md border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground"
                >
                  Sign in
                </Link>
              </div>
            </div>

            <div id="features" className="grid scroll-mt-20 gap-4 lg:grid-cols-[1fr_0.8fr]">
              <div className="grid content-end gap-4">
                <div className="rounded-[2rem] border border-border bg-card p-5 shadow-sm">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase text-muted-foreground">
                        Home feed
                      </p>
                      <h2 className="text-2xl font-semibold text-foreground">
                        Newest first, always
                      </h2>
                    </div>
                    <Sparkles className="h-6 w-6 text-primary" />
                  </div>
                  <div className="grid gap-3">
                    {feedPosts.map((post) => (
                      <div
                        key={post.title}
                        className="rounded-2xl border border-border bg-background p-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-semibold text-foreground">{post.title}</p>
                          <span className="rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground">
                            {post.replies} replies
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-muted-foreground">
                          {post.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[2rem] border border-border bg-primary p-5 text-primary-foreground">
                    <UsersRound className="mb-8 h-6 w-6" />
                    <div className="text-4xl font-semibold">Find people</div>
                    <p className="mt-2 text-sm opacity-90">
                      Search for people by name, and follow hashtags to find more like them.
                    </p>
                  </div>
                  <div className="rounded-[2rem] border border-border bg-card p-5">
                    <MessageCircle className="mb-8 h-6 w-6 text-primary" />
                    <div className="text-4xl font-semibold text-foreground">Join in</div>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Reply to a post, or to another reply, and keep each thread together.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid gap-4">
                <div className="rounded-[2rem] border border-border bg-card p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <PanelsTopLeft className="h-5 w-5 text-primary" />
                    <span className="text-sm font-semibold text-foreground">
                      A page for every member
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {profileParts.map((part, index) => (
                      <div
                        key={part.label}
                        className={
                          index === 0
                            ? 'col-span-2 rounded-2xl bg-background p-4'
                            : 'rounded-2xl bg-background p-4'
                        }
                      >
                        <p className="text-sm font-semibold text-foreground">{part.label}</p>
                        <p className="mt-2 text-xs text-muted-foreground">
                          {part.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-[2rem] border border-border bg-card p-5">
                  <ShieldCheck className="mb-6 h-6 w-6 text-primary" />
                  <p className="text-sm font-semibold text-foreground">Safe for members</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Anyone can block an account or report a post. Admins see reports in one queue, and members can download or delete their own data.
                  </p>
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
