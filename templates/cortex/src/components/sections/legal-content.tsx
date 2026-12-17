interface LegalSection {
  heading: string;
  body: string;
}

interface LegalContentProps {
  title: string;
  lastUpdated: string;
  sections: LegalSection[];
}

export function LegalContent({ title, lastUpdated, sections }: LegalContentProps) {
  return (
    <div className="py-20 lg:py-28 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-12 animate-fade-up">
        <h1 className="text-[clamp(2rem,4vw,3rem)] font-bold tracking-tight text-(--text-primary)">
          {title}
        </h1>
        <p className="mt-2 text-sm text-(--text-tertiary)">
          Last updated: {lastUpdated}
        </p>
      </div>

      <div className="flex flex-col gap-8">
        {sections.map(({ heading, body }, i) => (
          <section
            key={heading}
            className="animate-fade-up"
            style={{ animationDelay: `${Math.min(i * 30, 200)}ms` }}
          >
            <h2 className="text-base font-semibold text-(--text-primary) mb-2">
              {heading}
            </h2>
            <p className="text-sm text-(--text-secondary) leading-relaxed">
              {body}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}
