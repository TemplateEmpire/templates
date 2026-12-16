/* DEMO_CONTENT — This page contains fictional open-role listings, benefits, and
   team culture copy. Replace every job title, location, salary band, benefit
   description, and hiring-process step with your real careers content before
   publishing. */

import type { Metadata } from 'next';
import Link from 'next/link';
import { MapPin, Clock, Briefcase, Heart, GraduationCap, TreePine, Dumbbell, Plane } from 'lucide-react';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  alternates: { canonical: '/careers/' },
  title: 'Careers',
  description:
    `Join ${SITE_CONFIG.name} and help build the infrastructure for a net-zero economy. View open roles in engineering, sustainability, design, and more.`,
};

// CUSTOMISE: Replace with real data before launch
const ROLES = [
  {
    title: 'Sustainability Analyst',
    department: 'Science',
    location: 'London / Remote',
    type: 'Full-time',
    description:
      'Work with our science team to validate emission factor datasets, build methodology documentation, and support customers with complex Scope 3 accounting.',
  },
  {
    title: 'Carbon Data Engineer',
    department: 'Engineering',
    location: 'Berlin / Remote',
    type: 'Full-time',
    description:
      'Build and maintain the data pipelines that ingest, validate, and transform emissions data from ERPs, utilities, and IoT sources at scale.',
  },
  {
    title: 'Full-Stack Developer',
    department: 'Engineering',
    location: 'London / Remote',
    type: 'Full-time',
    description:
      'Ship features across our Next.js frontend and Python backend. Recent projects include real-time Sankey visualisations and CSRD report generation.',
  },
  {
    title: 'Product Designer',
    department: 'Design',
    location: 'Remote (EU)',
    type: 'Full-time',
    description:
      'Design data-dense interfaces that make complex emissions data accessible. You will own flows from supplier engagement to board-level reporting.',
  },
  {
    title: 'Climate Policy Lead',
    department: 'Policy',
    location: 'Brussels / Remote',
    type: 'Full-time',
    description:
      `Track evolving regulations (CSRD, SEC, ISSB) and translate them into product requirements. Represent ${SITE_CONFIG.name} in industry working groups.`,
  },
  {
    title: 'Customer Success Manager',
    department: 'Customer Success',
    location: 'New York / Remote',
    type: 'Full-time',
    description:
      'Own the post-sale relationship for enterprise accounts. Guide customers through onboarding, data collection, and their first audit-ready report.',
  },
] as const;

const BENEFITS = [
  {
    icon: Heart,
    title: 'Health & wellbeing',
    description: 'Comprehensive health, dental, and vision insurance. Mental health support included.',
  },
  {
    icon: Plane,
    title: '30 days PTO',
    description: 'Generous paid time off plus public holidays in your country of residence.',
  },
  {
    icon: GraduationCap,
    title: 'Learning budget',
    description: 'Annual stipend for conferences, courses, and books to grow your expertise.',
  },
  {
    icon: TreePine,
    title: 'Carbon-neutral commute',
    description: 'We offset your commute emissions and subsidise public transport or e-bike leasing.',
  },
  {
    icon: Dumbbell,
    title: 'Wellness stipend',
    description: 'Monthly allowance for gym, fitness classes, or any wellness activity you choose.',
  },
  {
    icon: Briefcase,
    title: 'Equity participation',
    description: 'All full-time employees receive stock options so you share in the upside.',
  },
] as const;

const VALUES = [
  {
    title: 'Science first',
    description: 'We follow the data, not the narrative. Every methodology is peer-reviewed and published openly.',
  },
  {
    title: 'Ship with urgency',
    description: 'The climate crisis does not wait. We move fast, iterate publicly, and hold ourselves accountable.',
  },
  {
    title: 'Radical transparency',
    description: 'Open about our methods, our limitations, and our roadmap. No greenwashing, ever.',
  },
  {
    title: 'Build for scale',
    description: 'Designed for the largest supply chains: thousands of suppliers, millions of data points.',
  },
] as const;

export default function CareersPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        {/* Hero */}
        <section
          className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center"
          style={{
            paddingTop: 'clamp(3rem, 6vh, 8rem)',
            paddingBottom: 'clamp(3rem, 6vh, 8rem)',
          }}
        >
          <Badge variant="secondary" className="mb-4">We&apos;re hiring</Badge>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground mb-6 leading-tight">
            Help build the infrastructure for a net-zero economy
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {SITE_CONFIG.name} is on a mission to make carbon accounting as rigorous and
            accessible as financial reporting. Join a team where your work has measurable
            climate impact.
          </p>
        </section>

        {/* Values */}
        <section className="bg-surface-2" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-center mb-10">What we believe</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {VALUES.map((value) => (
                <div key={value.title} className="space-y-2">
                  <h3 className="font-semibold text-foreground">{value.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{value.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Open roles */}
        <section
          className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8"
          style={{
            paddingTop: 'clamp(3rem, 6vh, 8rem)',
            paddingBottom: 'clamp(3rem, 6vh, 8rem)',
          }}
        >
          <h2 className="text-2xl font-bold text-center mb-10">Open roles</h2>
          <div className="space-y-4">
            {ROLES.map((role) => (
              <Card key={role.title}>
                <CardContent className="p-6">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <h3 className="font-semibold text-lg text-foreground">{role.title}</h3>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="outline">
                          <Briefcase className="h-3 w-3" />
                          {role.department}
                        </Badge>
                        <Badge variant="outline">
                          <MapPin className="h-3 w-3" />
                          {role.location}
                        </Badge>
                        <Badge variant="outline">
                          <Clock className="h-3 w-3" />
                          {role.type}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">{role.description}</p>
                    </div>
                    <Button size="sm" className="shrink-0 self-start" asChild>
                      <Link href="/contact/">Apply</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Benefits */}
        <section className="bg-surface-2" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-center mb-10">Benefits & perks</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {BENEFITS.map((benefit) => (
                <div key={benefit.title} className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                    <benefit.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{benefit.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed mt-1">{benefit.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section
          className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center"
          style={{
            paddingTop: 'clamp(3rem, 6vh, 8rem)',
            paddingBottom: 'clamp(3rem, 6vh, 8rem)',
          }}
        >
          <h2 className="text-2xl font-bold mb-4">Don&apos;t see your role?</h2>
          <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
            We are always looking for exceptional people. Send us a note and tell us how you
            would contribute to {SITE_CONFIG.name}&apos;s mission.
          </p>
          <Button asChild>
            <Link href="/contact/">Get in touch</Link>
          </Button>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
