'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from "motion/react";
import { useMotionSafe } from "@/lib/motion";
import { Star, Phone, Mail, Calendar, GraduationCap, BadgeCheck } from 'lucide-react';
import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { MOCK_PROVIDER_PROFILES } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import { SITE_CONFIG } from "@/config/site";

type Tab = 'overview' | 'availability' | 'reviews';

const TABS: { key: Tab; label: string }[] = [
  { key: 'overview',     label: 'Overview'     },
  { key: 'availability', label: 'Availability' },
  { key: 'reviews',      label: 'Reviews'      },
];

const WEEK_SLOTS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const TIME_PERIODS = ['Morning', 'Afternoon', 'Evening'] as const;
const PERIOD_TIMES = { Morning: '8:00 AM - 12:00 PM', Afternoon: '12:00 PM - 5:00 PM', Evening: '5:00 PM - 7:00 PM' };

/* Availability grid: true = available, false = blocked */
const AVAILABILITY_GRID: Record<string, Record<typeof TIME_PERIODS[number], boolean>> = {
  Monday:    { Morning: true,  Afternoon: true,  Evening: false },
  Tuesday:   { Morning: true,  Afternoon: true,  Evening: false },
  Wednesday: { Morning: true,  Afternoon: false, Evening: false },
  Thursday:  { Morning: true,  Afternoon: true,  Evening: true  },
  Friday:    { Morning: true,  Afternoon: false, Evening: false },
};

const REVIEW_DATA = [
  { initials: 'EH', rating: 5, date: '2025-01-28', text: 'Dr. Chen is incredibly thorough and takes the time to explain everything. She caught an issue with my thyroid levels that my previous doctor missed. I feel so much more confident in my care now.', verified: true },
  { initials: 'MW', rating: 5, date: '2025-01-15', text: 'Best internist I have ever had. She truly listens and remembers details from previous visits. Her follow-up on my cardiac concerns was exceptional.', verified: true },
  { initials: 'SR', rating: 5, date: '2024-12-20', text: 'Dr. Chen is warm, professional, and incredibly knowledgeable. She helped me get my diabetes under control with a clear, manageable plan. Highly recommend.', verified: true },
  { initials: 'PN', rating: 4, date: '2024-11-30', text: 'Very knowledgeable doctor. Wait times can be a bit long but it is because she spends quality time with each patient. Worth the wait.', verified: true },
  { initials: 'KM', rating: 3, date: '2024-11-18', text: 'Dr. Chen is clearly skilled, but scheduling follow-ups is frustrating. Had to wait three weeks for a routine appointment. The portal messaging helps bridge the gap, but in-person availability could be better.', verified: true },
  { initials: 'JT', rating: 5, date: '2024-11-12', text: 'Excellent bedside manner and very up-to-date on the latest treatments. She coordinated my post-surgery care perfectly with the surgical team.', verified: true },
];

const RATING_DISTRIBUTION = [
  { stars: 5, count: 280 },
  { stars: 4, count: 24 },
  { stars: 3, count: 6 },
  { stars: 2, count: 1 },
  { stars: 1, count: 1 },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={cn('h-4 w-4', s <= Math.round(rating) ? 'text-[var(--vital-weight)] fill-[var(--vital-weight)]' : 'text-muted-foreground')}
          aria-hidden="true"
        />
      ))}
      <span className="ml-1 text-sm font-semibold text-foreground num">{rating}</span>
    </span>
  );
}

export default function ProviderProfilePage() {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const prefersReducedMotion = !useMotionSafe();
  const provider = MOCK_PROVIDER_PROFILES[0];
  if (!provider) return null;

  return (
    <DashboardShell title="Provider Profile">
      <div className="flex flex-col h-[calc(100vh-140px)] overflow-auto" data-lenis-prevent>
        <div className="space-y-6 shrink-0">
        {/* Profile header */}
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="flex items-start gap-5 flex-wrap">
            <div className="w-20 h-20 rounded-2xl bg-primary/20 flex items-center justify-center text-primary text-2xl font-bold font-display shrink-0">
              SC
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <h2 className="text-xl font-bold text-foreground font-display">{provider.name}</h2>
                  <p className="text-sm text-muted-foreground">{provider.credentials}</p>
                  <span className="inline-flex mt-1.5 items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary">
                    <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                    {provider.specialty}
                  </span>
                </div>
                <button className="h-11 px-6 rounded-lg border border-border text-foreground text-sm font-semibold hover:bg-muted transition-colors">
                  Edit Profile
                </button>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <StarRating rating={provider.rating} />
                <span className="text-xs text-muted-foreground num">{provider.reviewCount} reviews</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
                <a href={`mailto:${provider.email}`} className="flex items-center gap-1.5 hover:text-foreground transition-colors">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  {provider.email}
                </a>
                <span className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  {provider.phone}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="inline-flex rounded-lg border border-border bg-muted/30 p-1 gap-1" role="tablist" aria-label="Provider information">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              role="tab"
              aria-selected={activeTab === tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'px-4 py-2 text-sm font-medium rounded-md transition-colors',
                activeTab === tab.key
                  ? 'bg-card text-primary shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
        </div>

        {/* Tab content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -8 }}
            transition={{ duration: 0.25 }}
            role="tabpanel"
            aria-label={`${activeTab} tab content`}
            className="flex flex-col flex-1 min-h-0 mt-6"
          >
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="rounded-xl border border-border bg-card p-5">
                  <h3 className="font-semibold text-foreground mb-2">About</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{provider.bio}</p>
                </div>
                <div className="rounded-xl border border-border bg-card p-5">
                  <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-primary" aria-hidden="true" />
                    Education & Training
                  </h3>
                  <ul className="space-y-2">
                    {provider.education.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-border bg-card p-5">
                  <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <BadgeCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                    Board Certifications
                  </h3>
                  <ul className="space-y-2">
                    {provider.certifications.map((cert, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <CheckIcon />
                        {cert}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="rounded-xl border border-border bg-card p-5">
                    <h3 className="font-semibold text-foreground mb-3">Specialties & Focus Areas</h3>
                    <div className="flex flex-wrap gap-2">
                      {['Diabetes Management', 'Hypertension', 'Preventive Medicine', 'Chronic Disease', 'Geriatric Care', 'Women\'s Health'].map((s) => (
                        <span key={s} className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl border border-border bg-card p-5">
                    <h3 className="font-semibold text-foreground mb-3">Languages Spoken</h3>
                    <div className="flex flex-wrap gap-2">
                      {['English (Native)', 'Mandarin (Fluent)', 'Spanish (Conversational)'].map((l) => (
                        <span key={l} className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-muted text-foreground border border-border">
                          {l}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-card p-5">
                  <h3 className="font-semibold text-foreground mb-3">Insurance Accepted</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                    {['Aetna PPO', 'Blue Cross Blue Shield', 'Cigna', 'United Healthcare', 'Medicare', 'Humana', 'Kaiser Permanente', 'Tricare'].map((ins) => (
                      <div key={ins} className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2">
                        <CheckIcon />
                        <span className="text-xs text-muted-foreground">{ins}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'availability' && (
              <div className="space-y-5">
                <div className="rounded-xl border border-border bg-card p-5">
                  <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-primary" aria-hidden="true" />
                    Weekly Availability
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm" aria-label="Provider availability grid">
                      <thead>
                        <tr>
                          <th className="text-left pb-3 pr-4 font-semibold text-muted-foreground text-xs">Time Slot</th>
                          {WEEK_SLOTS.map((d) => (
                            <th key={d} className="pb-3 px-3 font-semibold text-muted-foreground text-center text-xs">{d.slice(0, 3)}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {TIME_PERIODS.map((period) => (
                          <tr key={period}>
                            <td className="py-3 pr-4">
                              <p className="font-medium text-foreground text-sm">{period}</p>
                              <p className="text-[11px] text-muted-foreground">{PERIOD_TIMES[period]}</p>
                            </td>
                            {WEEK_SLOTS.map((day) => {
                              const avail = AVAILABILITY_GRID[day]?.[period] ?? false;
                              return (
                                <td key={day} className="py-3 px-3 text-center">
                                  <span
                                    className={cn(
                                      'inline-flex items-center justify-center w-20 h-8 rounded-lg text-xs font-medium',
                                      avail ? 'bg-primary/15 text-primary border border-primary/20' : 'bg-muted text-muted-foreground border border-border'
                                    )}
                                    aria-label={avail ? `${day} ${period}: available` : `${day} ${period}: blocked`}
                                  >
                                    {avail ? 'Available' : 'Blocked'}
                                  </span>
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="flex items-center gap-3 mt-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-primary/15 text-primary border border-primary/20">
                      Available
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground border border-border">
                      Blocked
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-card p-5 space-y-3">
                  <h3 className="font-semibold text-foreground flex items-center gap-2">
                    <BadgeCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                    Office Location
                  </h3>
                  <p className="text-sm text-muted-foreground">{SITE_CONFIG.name} Medical Center, 456 Health Ave, San Francisco, CA 94102</p>
                </div>

                <div className="rounded-xl border border-[color:var(--vital-spo2)]/20 bg-[color:var(--vital-spo2)]/5 p-5">
                  <h3 className="font-semibold text-foreground mb-1">Telehealth Availability</h3>
                  <p className="text-sm text-muted-foreground">Available for telehealth visits Monday through Thursday afternoons. Telehealth appointments are scheduled in 30-minute blocks via the {SITE_CONFIG.name} portal.</p>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="flex flex-col flex-1 min-h-0 space-y-5">
                {/* Overall rating summary */}
                <div className="rounded-xl border border-border bg-card p-6">
                  <div className="flex flex-col sm:flex-row gap-6">
                    <div className="text-center sm:text-left shrink-0">
                      <p className="text-4xl font-bold text-foreground num">4.9</p>
                      <StarRating rating={4.9} />
                      <p className="text-xs text-muted-foreground mt-1 num">312 reviews</p>
                    </div>
                    <div className="flex-1 space-y-1.5">
                      {RATING_DISTRIBUTION.map((row) => {
                        const pct = Math.round((row.count / 312) * 100);
                        return (
                          <div key={row.stars} className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground w-6 text-right num">{row.stars}</span>
                            <Star className="h-3 w-3 text-[var(--vital-weight)] fill-[var(--vital-weight)]" aria-hidden="true" />
                            <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[var(--vital-weight)]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-xs text-muted-foreground w-8 num">{row.count}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Individual reviews — scrollable */}
                <div className="flex-1 overflow-y-auto min-h-0 space-y-4 -mx-1 px-1" data-lenis-prevent>
                {REVIEW_DATA.map((review, i) => (
                  <div key={i} className="rounded-xl border border-border bg-card p-5">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
                          <span className="text-xs font-bold text-primary">{review.initials}</span>
                        </div>
                        <div>
                          <StarRating rating={review.rating} />
                          {review.verified && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary mt-0.5">
                              <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                              Verified Patient
                            </span>
                          )}
                        </div>
                      </div>
                      <time className="text-xs text-muted-foreground shrink-0 num">{review.date}</time>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{review.text}</p>
                  </div>
                ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </DashboardShell>
  );
}

function CheckIcon() {
  return (
    <svg className="mt-0.5 w-3.5 h-3.5 text-[var(--status-normal)] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
    </svg>
  );
}
