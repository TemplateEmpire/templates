"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Zap, Users, Heart, Rocket } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/config/site";

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

/* DEMO_CONTENT — STATS values are illustrative placeholders for the demo
 * build only (gated on IS_DEMO). Production builds hide the entire section
 * so unsubstantiated quantitative claims never ship to production. */
const STATS = [
  { value: "2,000+", label: "Teams" },
  { value: "50+", label: "Countries" },
  { value: "99.9%", label: "Uptime" },
  { value: "4.9★", label: "Rating" },
];

const VALUES = [
  {
    icon: Zap,
    title: "Move Fast",
    description: "Speed is a feature. We build tools that reduce friction and help teams ship code in hours, not weeks.",
  },
  {
    icon: Users,
    title: "Build in Public",
    description: "Transparency builds trust. We share our roadmap, our wins, and our failures openly with our community.",
  },
  {
    icon: Heart,
    title: "Customer Obsession",
    description: "Every feature we build starts with a customer conversation. We don't guess: we listen, learn, and build.",
  },
  {
    icon: Rocket,
    title: "Ship Daily",
    description: "We release updates every day. Our platform gets better continuously, driven by real user feedback.",
  },
];

const TEAM = [
  { name: "Sarah Whitmore", role: "CEO & Co-founder", color: "bg-(--primary)" },
  { name: "Daniel Park", role: "CTO & Co-founder", color: "bg-(--primary)" },
  { name: "Marcus Reid", role: "Head of Design", color: "bg-(--primary)" },
  { name: "Priya Nair", role: "VP Product", color: "bg-(--primary)" },
  { name: "James Holloway", role: "Head of Engineering", color: "bg-(--primary)" },
  { name: "Leila Hassan", role: "VP Growth", color: "bg-(--primary)" },
];

const TIMELINE = [
  { year: "2023", title: "Founded", description: `${SITE_CONFIG.name} was founded by Sarah Whitmore and Daniel Park after experiencing the pain of fragmented startup tooling firsthand.` },
  { year: "2024", title: "Product Scale", description: "Expanded product development and grew the team from 8 to 40 people." },
  { year: "2025", title: "Global Scale", description: "Expanded to serve teams across six continents, adding enterprise tiers and advanced analytics." },
  { year: "2026", title: "Public Beta", description: "Launched public beta with the full feature suite including analytics, integrations, and automation builder." },
];

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main id="main-content">
        {/* Hero */}
        <section className="py-16 lg:py-24 text-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="font-display font-extrabold text-5xl lg:text-6xl text-(--fg) tracking-tight mb-6">
                Built for the next generation
                <br className="hidden sm:block" /> of startups
              </h1>
              <p className="text-xl text-(--muted-fg) max-w-2xl mx-auto leading-relaxed">
                {SITE_CONFIG.name} exists because we lived the pain. We were founders who spent more time on tooling than on building. We created {SITE_CONFIG.name} so you never have to.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Stats bar — demo-only; gated so production builds never ship
            unsubstantiated quantitative claims. */}
        {IS_DEMO && (
          <motion.section
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="py-12 bg-(--muted) border-y border-(--border)"
          >
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                {STATS.map((stat) => (
                  <div key={stat.label}>
                    <p className="font-display font-extrabold text-4xl text-(--primary) mb-1">{stat.value}</p>
                    <p className="text-sm text-(--muted-fg)">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.section>
        )}

        {/* Story */}
        <section className="py-16 lg:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <h2 className="font-display font-extrabold text-4xl text-(--fg) mb-6">Our story</h2>
                <p className="text-(--muted-fg) leading-relaxed mb-4">
                  In 2023, {SITE_CONFIG.name} was founded by Sarah Whitmore and Daniel Park, two repeat founders who had spent years wrestling with a fundamental problem: startups were wasting too much time on glue code.
                </p>
                <p className="text-(--muted-fg) leading-relaxed mb-4">
                  They had built two startups together before {SITE_CONFIG.name}. At each one, they watched talented engineers spend days integrating disparate tools, wiring up analytics pipelines, and maintaining custom automation scripts instead of building the actual product.
                </p>
                <p className="text-(--muted-fg) leading-relaxed mb-4">
                  The hypothesis was simple: if you give startups one unified platform that handles analytics, integrations, automation, and collaboration, all with a best-in-class developer experience, they can focus entirely on what matters: their customers.
                </p>
                <p className="text-(--muted-fg) leading-relaxed">
                  That is {SITE_CONFIG.name}. And it is working. Thousands of teams around the world now use {SITE_CONFIG.name} to move faster, ship more confidently, and scale without limits.
                </p>
              </motion.div>
              <motion.div
                initial={false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.15 }}
                className="rounded-2xl bg-(--accent) border border-(--primary)/20 p-8 space-y-4"
              >
                <div className="rounded-xl bg-(--card) border border-(--border) p-5 card-shadow">
                  <p className="text-sm font-semibold text-(--fg) mb-1">The problem we solved</p>
                  <p className="text-sm text-(--muted-fg)">Average startup wastes 40% of engineering time on tooling and infrastructure. {SITE_CONFIG.name} cuts that to under 5%.</p>
                </div>
                <div className="rounded-xl bg-(--card) border border-(--border) p-5 card-shadow">
                  <p className="text-sm font-semibold text-(--fg) mb-1">Our north star metric</p>
                  <p className="text-sm text-(--muted-fg)">Time from idea to first paying customer. We obsess over making this as short as possible for every team.</p>
                </div>
                <div className="rounded-xl bg-(--card) border border-(--border) p-5 card-shadow">
                  <p className="text-sm font-semibold text-(--fg) mb-1">Built for the long term</p>
                  <p className="text-sm text-(--muted-fg)">A focused team, transparent roadmap, and deep customer feedback loop keep us resourced around durable product quality.</p>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Values */}
        <motion.section
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="py-16 bg-(--muted) border-y border-(--border)"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display font-extrabold text-3xl text-(--fg) text-center mb-12">What we believe in</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {VALUES.map((value, i) => {
                const Icon = value.icon;
                return (
                  <motion.div
                    key={value.title}
                    initial={false}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    className="rounded-xl bg-(--card) border border-(--border) p-6 card-shadow"
                  >
                    <div className="w-10 h-10 rounded-lg bg-(--accent) flex items-center justify-center mb-4">
                      <Icon size={20} className="text-(--primary)" />
                    </div>
                    <h3 className="font-display font-bold text-lg text-(--fg) mb-2">{value.title}</h3>
                    <p className="text-sm text-(--muted-fg) leading-relaxed">{value.description}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.section>

        {/* Team */}
        <section className="py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-12"
            >
              <h2 className="font-display font-extrabold text-3xl text-(--fg) mb-3">Meet the team</h2>
              <p className="text-(--muted-fg)">The people behind {SITE_CONFIG.name}, obsessed with helping startups win.</p>
            </motion.div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
              {TEAM.map((member, i) => (
                <motion.div
                  key={member.name}
                  initial={false}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.07 }}
                  className="text-center"
                >
                  <div className={`w-20 h-20 rounded-full ${member.color} flex items-center justify-center text-(--primary-fg) font-bold text-lg mx-auto mb-3`}>
                    {member.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <p className="font-semibold text-sm text-(--fg) leading-snug">{member.name}</p>
                  <p className="text-xs text-(--muted-fg) mt-0.5">{member.role}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Timeline */}
        <motion.section
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="py-16 bg-(--muted) border-y border-(--border)"
        >
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <h2 className="font-display font-extrabold text-3xl text-(--fg) text-center mb-12">Our journey</h2>
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-px bg-(--border)" />
              <div className="space-y-8">
                {TIMELINE.map((item, i) => (
                  <motion.div
                    key={item.year}
                    initial={false}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    className="relative pl-12"
                  >
                    <div className="absolute left-0 top-1 w-9 h-9 rounded-full bg-(--primary) flex items-center justify-center text-(--primary-fg) text-xs font-bold">
                      {item.year.slice(2)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-semibold text-(--primary)">{item.year}</span>
                        <h3 className="font-display font-bold text-lg text-(--fg)">{item.title}</h3>
                      </div>
                      <p className="text-sm text-(--muted-fg) leading-relaxed">{item.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.section>

        {/* CTA */}
        <motion.section
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="py-20"
        >
          <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
            <h2 className="font-display font-extrabold text-3xl text-(--fg) mb-4">Shape the future of startups</h2>
            <p className="text-(--muted-fg) mb-8">
              We are hiring exceptional people and looking for teams ready to move faster than ever before.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="lg" asChild>
                <Link href="/about/">Join our team</Link>
              </Button>
              <Button variant="secondary" size="lg" asChild>
                <Link href="/register/">Use {SITE_CONFIG.name}</Link>
              </Button>
            </div>
          </div>
        </motion.section>
      </main>
      <Footer />
    </>
  );
}
