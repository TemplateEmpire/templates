import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Calendar, Clock, ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { BLOG_POSTS, BLOG_SLUGS } from "@/lib/finance-data";
import { SITE_CONFIG } from "@/config/site";

export function generateStaticParams() {
  return BLOG_SLUGS;
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const post = BLOG_POSTS.find((p) => p.slug === params.slug);
  if (!post) return { title: "Article Not Found" };
  return {
    alternates: { canonical: `/blog/${params.slug}/` },
    title: post.title,
    description: post.excerpt,
  };
}

const ARTICLE_CONTENT: Record<string, string[]> = {
  "corporate-expense-management-guide": [
    "Finance teams at growing companies face a paradox: as the business scales, expense management gets harder, not easier. More employees, more vendors, more currencies, more edge cases. Yet most teams are still relying on the same spreadsheet-and-receipt-photo workflow they used at 10 people.",
    "The cost of this approach isn't just frustration. Research from the Global Business Travel Association found that processing a single expense report manually costs an average of $58, and takes 20 minutes. For a company with 50 employees submitting monthly expenses, that's over $34,000 per year in pure processing cost, before counting errors and late reimbursements.",
    "Modern spend management platforms change this equation in three ways. First, they bring policy enforcement to the point of spend, before money leaves the company, not after. Virtual cards with merchant category restrictions mean employees literally cannot spend on out-of-policy vendors. Second, they automate categorization. Machine learning trained on millions of transactions can classify 94% of spend accurately on first pass. Third, they connect directly to your accounting system, eliminating the manual import step entirely.",
    "The CFOs who've moved to modern platforms report that their finance teams spend less time on expense administration and more time on actual financial analysis. One CFO told us: 'We used to spend the first two weeks of each month closing the books. Now it's two days.'",
    "The key to a successful transition is starting with virtual cards. They're the fastest win, immediately visible to employees and finance teams alike, and they set the foundation for everything else.",
  ],
  "virtual-cards-for-business": [
    "The business credit card was designed in a different era. A physical piece of plastic, shared among a team, with a single monthly statement. It made sense when most business travel was by senior executives and most software was bought at a store.",
    "Virtual cards flip this model entirely. Instead of one card for many people, you issue one card per purpose, or even one card per vendor. The marketing team gets a card for ad spend with a $10,000 monthly limit. The engineering team gets a card for SaaS tools with a $5,000 limit. Each card has its own rules, its own limit, and its own paper trail.",
    "The fraud prevention case alone justifies the switch. Virtual card numbers can be single-use: issue a number, make the payment, and the number is retired. A compromised number can't be used again. For subscription services, you can use a locked number that only works at that specific merchant.",
    "Reconciliation becomes trivial. Because each card maps to a cost center or project, categorization is automatic. Finance teams no longer spend the last week of the month figuring out who spent what at which vendor.",
    "The numbers back this up: companies using virtual cards report 62% faster expense reconciliation and 78% reduction in out-of-policy spend.",
  ],
  "b2b-spend-analytics": [
    "There's a moment every CFO has experienced: the board meeting where a number surprises you. Vendor spend up 40% year-over-year. A software category you didn't know existed. A line item that should have been caught in Q2.",
    "The problem isn't that finance teams aren't paying attention. It's that they're looking at data that's already weeks old. By the time the month-end report is ready, the quarter is half over.",
    "Real-time spend analytics changes the fundamental relationship finance teams have with company money. Instead of reporting on what happened, they can act on what's happening. See a software vendor's spend accelerating? Pause new purchases before renewal. Notice a department over budget in week two? Have that conversation in week two, not week nine.",
    "The most powerful use case is vendor consolidation. When finance teams can see total spend by vendor across all payment methods (credit cards, bank transfers, ACH) they routinely find 3-5 redundant tools in each department. One enterprise finance team found $240,000 in annual savings in their first spend audit.",
    "Category intelligence is the second major win. With automated ML categorization, finance teams can benchmark their spend mix against industry norms. Are you spending too much on travel relative to revenue? Too little on sales tools? The data answers these questions before the board asks them.",
  ],
  "kyb-compliance-explained": [
    "Know Your Business (KYB) compliance is a regulatory requirement that financial services companies must verify the legal identity of business customers before providing financial services. It's the business equivalent of KYC (Know Your Customer) for individuals.",
    "If you're building or deploying a spend management platform, payment infrastructure, or corporate banking service, KYB isn't optional. It's required by FinCEN, the EU's 5AMLD, and equivalent regulations globally. The penalties for non-compliance range from fines to operating license revocations.",
    "The KYB process typically involves three phases. First, business verification: confirming the company exists as a legal entity, has a valid EIN or VAT number, and is incorporated in the stated jurisdiction. Second, beneficial ownership: identifying any individuals who own 25% or more of the company and verifying their identities. Third, ongoing monitoring: screening against sanction lists and PEP (Politically Exposed Person) databases on an ongoing basis.",
    "The challenge for product teams is that KYB can create significant onboarding friction. A multi-day manual review process drops conversion rates dramatically. Modern platforms solve this by automating the verification steps, using government data APIs to confirm entity registration in real-time, and using document verification services for identity checks.",
    "The goal is a verification flow that feels like part of the product, not a compliance hurdle. The best implementations complete verification in under 5 minutes for standard businesses, with a manual review queue for edge cases.",
  ],
  "multi-currency-ledger-setup": [
    "Multi-currency accounting is where many finance teams first encounter the limits of their tools. A single USD bank account is simple. Add a GBP account, some EUR expenses, and a few USD-denominated vendor contracts billed in local currency, and suddenly the month-end close requires a finance degree and a lot of patience.",
    "The fundamental challenge is exchange rate timing. When does an expense get recorded at today's rate, the rate on the invoice date, or the rate when payment clears? Different accounting standards (GAAP vs. IFRS) have different rules. Different line items have different rules within the same standard.",
    "A well-configured multi-currency ledger handles this automatically. Each transaction is recorded in both the transaction currency and the functional currency (usually USD for US companies). FX differences between the transaction date and settlement date are automatically recorded as realized or unrealized FX gains and losses.",
    "The practical setup for most growing companies: pick a functional currency (the primary currency of your operations), configure your accounting system to record all transactions with both the original currency amount and the functional currency equivalent, and set up automatic daily rate imports from a reliable FX provider.",
    "The operational win comes from bank account management. Instead of moving money between accounts to cover FX exposure, virtual cards let you issue cards denominated in local currencies, settled from your USD account at the day's market rate. Your accounting system sees USD; your employee sees euros.",
  ],
  "expense-policy-automation": [
    "Most expense policies fail not because employees want to violate them, but because they don't know they're about to. The hotel was over the per-night limit by $12. The meal was above the daily allowance. The software purchase needed a procurement approval. Nobody flagged it at the moment of spend.",
    "Manual policy enforcement, reviewing receipts after the fact, is both expensive and ineffective. It's expensive because it requires human review time for every out-of-policy item. It's ineffective because by the time the review happens, the money has already been spent.",
    "Automated policy enforcement moves the guardrails to the point of purchase. Virtual cards can be pre-configured with merchant category restrictions, spend limits, and time-window controls. An employee with a $200 meal budget simply cannot spend $300 on a business dinner, the card declines at $200.01.",
    "The more sophisticated platforms go further with real-time approval workflows. A spend request above a threshold automatically routes to a manager for mobile approval before the transaction can complete. The approval loop takes 30 seconds; the employee knows before they hand over the card.",
    "Companies that implement automated policy enforcement report an average 34% reduction in out-of-policy spend in the first 90 days, not because employees are penalized, but because the policy is now visible and enforced at the moment it matters.",
  ],
  "fintech-security-soc2": [
    "SOC 2 Type II is becoming a baseline requirement for financial software procurement at enterprise companies. Before signing a contract with a new vendor, procurement teams ask one question first: are you SOC 2 Type II certified?",
    "Understanding what this actually means is important for both developers and vendors. SOC 2 is a framework developed by the American Institute of CPAs (AICPA) covering five Trust Service Criteria: Security, Availability, Processing Integrity, Confidentiality, and Privacy. Type II specifically means that an independent auditor has verified the company's controls were operating effectively over a defined period (typically 6-12 months), not just that they exist on paper.",
    "For developers evaluating finance software, the SOC 2 report is a starting point, not a finish line. Ask for the full report (not just the summary), and look specifically for exceptions. An exception means an auditor found a control that wasn't functioning as described. One exception in a non-critical area may be acceptable; multiple exceptions in access controls or data encryption are red flags.",
    "The specific controls that matter most for financial data: encryption at rest and in transit (look for AES-256 and TLS 1.3), access control (role-based, least privilege, MFA required), incident response (documented procedures, tested at least annually), and background check requirements for personnel with access to production systems.",
    "PCI DSS Level 1 is separately important if the vendor handles payment card data. SOC 2 and PCI DSS overlap in some areas but are distinct certifications. A vendor can be SOC 2 certified without being PCI DSS compliant. For corporate card and payment infrastructure, you need both.",
  ],
};

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) notFound();

  const paragraphs = ARTICLE_CONTENT[slug] ?? [post.excerpt];

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="pt-16">
        <article className="py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            {/* Back */}
            <Link
              href="/blog/"
              className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All articles
            </Link>

            {/* Meta */}
            <Badge variant="secondary" className="mb-4">{post.category}</Badge>
            <h1 className="font-sans text-3xl font-bold text-foreground sm:text-4xl">
              {post.title}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                {new Date(post.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {post.readTime} read
              </span>
            </div>

            {/* Author */}
            <div className="mt-6 flex items-center gap-3 rounded-lg border border-border bg-card p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                {post.author.split(" ").map((n) => n[0]).join("")}
              </div>
              <div>
                <div className="font-medium text-foreground">{post.author}</div>
                <div className="text-xs text-muted-foreground">{post.authorRole}</div>
              </div>
            </div>

            {/* Content */}
            <div className="prose-fintech mt-10 space-y-5">
              {paragraphs.map((para, i) => (
                <p key={i} className="leading-relaxed text-muted-foreground">
                  {para}
                </p>
              ))}
            </div>

            {/* CTA */}
            <div className="mt-16 rounded-xl border border-primary/30 bg-primary/5 p-8 text-center">
              <h2 className="text-xl font-bold text-foreground">
                Ready to modernize your spend management?
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Join finance teams using {SITE_CONFIG.name}.
              </p>
              <Link
                href="/register/"
                className="mt-4 inline-flex items-center rounded-md bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                Start free trial
              </Link>
            </div>
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
