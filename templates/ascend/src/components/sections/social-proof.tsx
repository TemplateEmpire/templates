/* Server Component — renders <RevealOnScroll> as a Client Component
   boundary. Static testimonial copy, logo strip, and section wrapper
   markup stay on the server so we don't hydrate the entire section. */
import { Star } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

const testimonials = [
  {
    quote:
      "Ascend gave us a single source of truth for our team's skill coverage. We halved the time to stand up new project squads.",
    name: "Priya Mehta",
    role: "VP of Engineering",
    company: "VeraCloud",
    avatarColor: "var(--viz-green)",
  },
  {
    quote:
      "The skill matrix alone pays for itself. Now I can see exactly which engineers are ready for a cloud-native migration.",
    name: "James O'Sullivan",
    role: "CTO",
    company: "Aurelian Tech",
    avatarColor: "var(--viz-blue)",
  },
  {
    quote:
      "Our L&D team went from spreadsheets to a real system in one week. Managers now check skills before they staff a project.",
    name: "Sofia Andrade",
    role: "Head of People",
    company: "Novaform",
    avatarColor: "var(--viz-amber)",
  },
];

export function SocialProof() {
  return (
    <section
      className="cv-auto bg-(--bg-elevated)"
      aria-labelledby="social-proof-title"
      style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center mb-14">
          <h2
            id="social-proof-title"
            className="text-3xl font-bold text-(--text-primary) sm:text-4xl"
          >
            What L&D teams say
          </h2>
          <p className="mt-4 text-lg text-(--text-secondary)">
            Sample testimonials. These people and companies are invented.
          </p>
        </div>

        {/* Testimonials — single RevealOnScroll wrapper around the grid, no per-item stagger. */}
        <RevealOnScroll variant="fade-up">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t) => (
            <li
              key={t.name}
              className="panel p-6 flex flex-col"
            >
              {/* Stars */}
              <div className="flex gap-0.5 mb-4" role="img" aria-label="5 stars">
                {Array.from({ length: 5 }).map((_, j) => (
                  <Star
                    key={j}
                    className="h-4 w-4 fill-(--brand-xp) text-(--brand-xp)"
                    aria-hidden
                  />
                ))}
              </div>

              <blockquote className="flex-1 text-sm text-(--text-secondary) leading-relaxed italic mb-5">
                &ldquo;{t.quote}&rdquo;
              </blockquote>

              <div className="flex items-center gap-3 pt-4 border-t border-(--border-default)">
                <Avatar
                  name={t.name}
                  color={t.avatarColor}
                  size="sm"
                />
                <div>
                  <p className="text-sm font-semibold text-(--text-primary)">
                    {t.name}
                  </p>
                  <p className="text-xs text-(--text-tertiary)">
                    {t.role} · {t.company}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
        </RevealOnScroll>
      </div>
    </section>
  );
}
