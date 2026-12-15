"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Mail, MapPin, BookOpen, Users, Building } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SITE_CONFIG } from "@/config/site";
import { FormConsent } from "@/components/ui/form-consent";

const SUBJECT_OPTIONS = [
  "General inquiry",
  "Sales & pricing",
  "Technical support",
  "Partnership",
  "Press & media",
  "Other",
];

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export default function ContactPage() {
  const [form, setForm] = useState<FormState>({ name: "", email: "", subject: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <>
      <Navbar />
      <main id="main-content">
        <section className="py-16 lg:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-12"
            >
              <h1 className="font-display font-extrabold text-5xl text-(--fg) tracking-tight mb-4">Get in touch</h1>
              <p className="text-xl text-(--muted-fg) max-w-xl mx-auto">
                Have a question, a feature request, or want to talk about Enterprise? We would love to hear from you.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Form */}
              <motion.div
                initial={false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                {submitted ? (
                  <div className="rounded-2xl bg-(--accent) border border-(--primary)/20 p-10 text-center h-full flex flex-col items-center justify-center min-h-[400px]">
                    <div className="text-5xl mb-4">🎉</div>
                    <h2 className="font-display font-bold text-2xl text-(--accent-fg) mb-2">Message sent!</h2>
                    <p className="text-(--accent-fg) opacity-80">
                      Thanks for reaching out{form.name ? `, ${form.name}` : ""}. We will get back to you within 24 hours.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="contact-name" className="block text-sm font-medium text-(--fg) mb-1.5">Name</label>
                        <Input
                          id="contact-name"
                          placeholder="Sarah Whitmore"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="contact-email" className="block text-sm font-medium text-(--fg) mb-1.5">Email</label>
                        <Input
                          id="contact-email"
                          type="email"
                          placeholder="alex@startup.com"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="contact-subject" className="block text-sm font-medium text-(--fg) mb-1.5">Subject</label>
                      <select
                        id="contact-subject"
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                        required
                        className="flex h-10 w-full rounded-lg border border-(--border) bg-(--input) px-3 py-2 text-sm text-(--fg) focus:outline-none focus:ring-2 focus:ring-(--ring)"
                      >
                        <option value="" disabled>Select a subject</option>
                        {SUBJECT_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="contact-message" className="block text-sm font-medium text-(--fg) mb-1.5">Message</label>
                      <textarea
                        id="contact-message"
                        placeholder="Tell us how we can help..."
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        required
                        rows={6}
                        className="flex w-full rounded-lg border border-(--border) bg-(--input) px-3 py-2.5 text-sm text-(--fg) placeholder:text-(--muted-fg) focus:outline-none focus:ring-2 focus:ring-(--ring) resize-none"
                      />
                    </div>
                    <Button type="submit" size="lg" className="w-full">Send message</Button>
                    <FormConsent purpose="to respond to your enquiry" />
                  </form>
                )}
              </motion.div>

              {/* Info */}
              <motion.div
                initial={false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.15 }}
                className="space-y-8"
              >
                {/* Contact details */}
                <div>
                  <h2 className="font-display font-bold text-xl text-(--fg) mb-4">Contact details</h2>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-sm text-(--muted-fg)">
                      <Mail size={16} className="text-(--primary) shrink-0" />
                      <a href={`mailto:${SITE_CONFIG.contact.email}`} className="hover:text-(--primary) transition-colors">{SITE_CONFIG.contact.email}</a>
                    </div>
                    <div className="flex items-start gap-3 text-sm text-(--muted-fg)">
                      <MapPin size={16} className="text-(--primary) shrink-0 mt-0.5" />
                      <span>{SITE_CONFIG.legalEntity.registeredAddress}</span>
                    </div>
                  </div>
                </div>

                {/* Social — DEMO_CONTENT: read from SITE_CONFIG.social so a
                    developer config edit propagates here. Hardcoded URLs
                    previously bypassed SITE_CONFIG. */}
                {/* Hide the whole "Follow us" block when no real social URLs
                    are configured. SITE_CONFIG.social defaults to the "/#"
                    sentinel; rendering those would link to a hash on the
                    home page, which is worse than not showing the block. */}
                {(() => {
                  const socials = [
                    { label: "Twitter / X", href: SITE_CONFIG.social.twitter },
                    { label: "GitHub", href: SITE_CONFIG.social.github },
                    { label: "LinkedIn", href: SITE_CONFIG.social.linkedin },
                  ].filter(({ href }) => href && href !== "/#" && href !== "#");
                  if (socials.length === 0) return null;
                  return (
                    <div>
                      <h2 className="font-display font-bold text-xl text-(--fg) mb-4">Follow us</h2>
                      <div className="flex flex-wrap gap-3">
                        {socials.map(({ label, href }) => (
                          <a
                            key={label}
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 rounded-lg border border-(--border) bg-(--card) text-sm text-(--muted-fg) hover:text-(--fg) hover:border-(--primary) transition-colors"
                          >
                            {label}
                          </a>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* Support options */}
                <div>
                  <h2 className="font-display font-bold text-xl text-(--fg) mb-4">Support options</h2>
                  <div className="space-y-3">
                    {[
                      { icon: BookOpen, title: "Documentation", description: "Browse our guides and API reference", href: "/docs/" },
                      { icon: Users, title: "Community Forum", description: "Ask questions and share with the community", href: "#" },
                      { icon: Building, title: "Enterprise Support", description: "Dedicated support for Enterprise customers", href: "/contact/" },
                    ].map(({ icon: Icon, title, description, href }) => (
                      <a
                        key={title}
                        href={href}
                        className="flex items-start gap-3 p-4 rounded-xl border border-(--border) bg-(--card) hover:border-(--primary) hover:bg-(--accent) transition-colors"
                      >
                        <div className="w-9 h-9 rounded-lg bg-(--accent) flex items-center justify-center shrink-0">
                          <Icon size={16} className="text-(--primary)" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-(--fg)">{title}</p>
                          <p className="text-xs text-(--muted-fg) mt-0.5">{description}</p>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
