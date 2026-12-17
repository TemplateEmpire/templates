/* DEMO_CONTENT
 * Contact-page content cards. The sales/support/partnerships email
 * literals here are demo placeholders rendered for layout — developers
 * should replace with SITE_CONFIG.contact.* references when wiring
 * real inboxes.
 */
import { Mail, MessageSquare, MapPin } from "lucide-react";
import { FormConsent } from "@/components/ui/form-consent";

const CONTACTS = [
  { Icon: Mail, title: "Sales", description: "Talk to our team about pricing, enterprise plans, or custom deployments.", email: "sales@cortex.example" },
  { Icon: MessageSquare, title: "Support", description: "Technical issues, bug reports, or questions about the platform.", email: "support@cortex.example" },
  { Icon: MapPin, title: "Partnerships", description: "Integration partnerships, reseller programs, and co-marketing.", email: "partnerships@cortex.example" },
];

export function ContactContent() {
  return (
    <div className="py-[clamp(5rem,8vh,7rem)]">
      <div className="relative overflow-hidden">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-[clamp(3rem,6vh,5rem)]">
          <div className="text-center mb-14 animate-fade-up">
            <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-(--brand-violet) mb-3">
              Contact
            </p>
            <h1 className="text-[clamp(2rem,4vw,3.2rem)] font-bold tracking-tight text-(--text-primary)">
              Get in touch
            </h1>
            <p className="mt-4 text-lg text-(--text-secondary) max-w-xl mx-auto">
              Whether you need a demo, have a technical question, or want to explore
              partnerships, we are here to help.
            </p>
          </div>
        </div>
      </div>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-[clamp(2rem,4vh,3rem)]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CONTACTS.map(({ Icon, title, description, email }, i) => (
            <div
              key={title}
              className="panel p-6 text-center animate-fade-up"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-(--brand-violet-muted) border border-(--border-accent) mx-auto mb-4">
                <Icon className="w-5 h-5 text-(--brand-violet)" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-semibold text-(--text-primary) mb-2">{title}</h3>
              <p className="text-xs text-(--text-secondary) leading-relaxed mb-3">{description}</p>
              <p className="text-xs font-mono text-(--brand-violet)">{email}</p>
            </div>
          ))}
        </div>

        {/* Contact Form Mock */}
        <div className="panel p-8 mt-8 animate-fade-up" style={{ animationDelay: "200ms" }}>
          <h2 className="text-base font-semibold text-(--text-primary) mb-6">Send us a message</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="contact-name" className="block text-xs font-semibold text-(--text-secondary) mb-1.5">Name</label>
              <input id="contact-name" type="text" placeholder="Your name" className="w-full px-3 py-2 rounded-md bg-(--bg-elevated) border border-(--border-default) text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:outline-none focus:border-(--brand-violet)" />
            </div>
            <div>
              <label htmlFor="contact-email" className="block text-xs font-semibold text-(--text-secondary) mb-1.5">Email</label>
              <input id="contact-email" type="email" placeholder="you@company.com" className="w-full px-3 py-2 rounded-md bg-(--bg-elevated) border border-(--border-default) text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:outline-none focus:border-(--brand-violet)" />
            </div>
          </div>
          <div className="mb-4">
            <label htmlFor="contact-subject" className="block text-xs font-semibold text-(--text-secondary) mb-1.5">Subject</label>
            <select id="contact-subject" className="w-full px-3 py-2 rounded-md bg-(--bg-elevated) border border-(--border-default) text-sm text-(--text-primary) focus:outline-none focus:border-(--brand-violet)">
              <option>Sales enquiry</option>
              <option>Technical support</option>
              <option>Partnership</option>
              <option>Other</option>
            </select>
          </div>
          <div className="mb-6">
            <label htmlFor="contact-message" className="block text-xs font-semibold text-(--text-secondary) mb-1.5">Message</label>
            <textarea id="contact-message" rows={4} placeholder="Tell us how we can help..." className="w-full px-3 py-2 rounded-md bg-(--bg-elevated) border border-(--border-default) text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:outline-none focus:border-(--brand-violet) resize-none" />
          </div>
          <button
            type="button"
            className="px-6 py-2.5 rounded-lg bg-(--brand-violet) text-(--bg-deep) text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            Send message
          </button>
          <FormConsent purpose="to respond to your enquiry" className="mt-3" />
        </div>
      </section>
    </div>
  );
}
