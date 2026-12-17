/* DEMO_CONTENT
 * All blog post content is sample text for demonstration purposes.
 * Replace with your own articles before publishing.
 * See CUSTOMIZATION.md for guidance.
 */
import type { Metadata } from "next";
import { BlogPostClient } from "./blog-post-client";
import { ALL_SLUGS, type BlogPostDetail } from "@/lib/blog-data";
import { SITE_CONFIG } from "@/lib/site-config";

const N = SITE_CONFIG.name;

const POSTS: Record<string, BlogPostDetail> = {
  "ledes-billing-guide": {
    title: "The complete guide to LEDES billing for law firms",
    category: "Billing",
    date: "Apr 20, 2026",
    readTime: "3 min read",
    author: { name: "Practice Team", role: "Billing & Revenue" },
    content: [
      "## What Is LEDES?",
      "LEDES (Legal Electronic Data Exchange Standard) defines a structured format for electronic invoices. It was created to let law firms submit bills to corporate clients in a machine-readable format that feeds directly into e-billing systems without manual re-entry.",
      "## LEDES 1998B vs LEDES 2000",
      "LEDES 1998B is the most widely used format. It uses a flat pipe-delimited structure and is accepted by virtually every corporate legal department and e-billing vendor. LEDES 2000 is XML-based and supports multi-currency invoices, preferred by some global companies. Check with your client which format their system requires.",
      "## UTBMS Task Codes",
      "Every time entry in a LEDES invoice must carry a Uniform Task-Based Management System (UTBMS) task code. The most common codes are L100 (case assessment), L200 (pre-trial pleadings), L300 (trial preparation), and L400 (appeal). Billing time without a code will cause the invoice to be rejected.",
      "## Activity Codes",
      "Activity codes describe what you did within a task: A101 (planning), A102 (research), A103 (drafting), A104 (review), A105 (communication). Most corporate clients require both a task code and an activity code on every line.",
      "## Common Rejection Reasons",
      "The most common LEDES rejections are: missing UTBMS codes, invoice total mismatch (line items don't sum to the invoice total), date format errors (LEDES expects YYYYMMDD), and non-compliant matter IDs. Run a validation pass before submitting.",
      `## Submitting Through ${N}`,
      `Open the matter, go to Billing, select the time entries you want to include, and click 'Generate LEDES Invoice'. ${N} pre-validates the output and flags any missing codes before you download the file. You can also schedule automatic invoice generation at the end of each month.`,
    ],
  },
  "conflict-check-best-practices": {
    title: "Conflict of interest checking: what every firm should do before intake",
    category: "Practice Management",
    date: "Apr 5, 2026",
    readTime: "3 min read",
    author: { name: "Risk & Compliance", role: "Practice Management" },
    content: [
      "## Why Conflict Checking Matters",
      "A missed conflict of interest can result in professional discipline, malpractice liability, and disqualification from a matter mid-proceedings. The cost of a thorough check is minutes; the cost of a missed conflict can be years.",
      "## What to Check",
      "At minimum, run a search against: (1) the new client's full legal name and all known trading names, (2) every adverse party named in the matter, (3) related corporate entities (parent companies, subsidiaries), and (4) the referring party, if any. Courts have held that a firm's conflict obligation extends to entities in the same corporate family.",
      "## The Three-Party Problem",
      "The hardest conflicts to catch are triangular: you represented Party A against Party B five years ago, and now Party A is adverse to Party C, who is asking you to represent them today. A name-only search misses this. Your conflict system needs to track matter relationships, not just client names.",
      "## Timing",
      "Run the conflict check before you accept a new instruction, before you open a new matter for an existing client, and again before you appear on behalf of a client in a new jurisdiction. Some firms run checks again when new parties join an existing matter.",
      "## Documenting the Search",
      "Save the conflict check result (including the date, the search terms used, and who ran it) to the matter file. If a conflict is later alleged, you need to show that a reasonable search was conducted at the right time.",
      `## Using ${N} for Conflict Checks`,
      `From the Conflicts page in your dashboard, enter the party name and click Check. ${N} searches your entire matter history and flags any existing relationships with a risk level (Clear, Review, or Conflict). The check is logged automatically to the matter when you proceed.`,
    ],
  },
  "matter-pipeline-kanban": {
    title: "Why Kanban is the right model for matter management",
    category: "Product",
    date: "Mar 18, 2026",
    readTime: "3 min read",
    author: { name: "Product Team", role: "Product" },
    content: [
      "## The Problem with Spreadsheets",
      "Most firms start managing matters in a spreadsheet. It works until it doesn't: columns proliferate, sorting breaks, and nobody can tell at a glance where the bottleneck is. By the time a deadline is missed, the spreadsheet has already lied to you.",
      "## Kanban for Legal Work",
      "Kanban (from the Japanese for 'signboard') was developed for manufacturing but translates well to legal matter management. Each matter is a card that moves through defined columns representing its lifecycle stage. You can see every matter and its current stage without filtering or sorting.",
      `## The ${N} Pipeline`,
      `We use five stages: Intake (new matter, conflict check pending), Active (matter opened, work in progress), Review (internal or client review required), Pending (waiting on a third party, court date, or regulatory decision), and Closed. Firms can customise the column names and colours to match their existing workflows.`,
      "## Deadline Countdown Badges",
      `Every matter card in ${N} shows a countdown badge for the next important deadline. When a deadline is within seven days, the badge turns amber. When it is within 48 hours, it turns red. A glance at the board tells you which matters need attention today.`,
      "## Moving Matters Forward",
      "Dragging a card to the next column triggers a log entry, timestamps the stage change, and, if you have configured it, sends a notification to the responsible fee-earner. The matter history gives you a full audit trail of every stage transition.",
    ],
  },
  "time-capture-habits": {
    title: "Seven time-capture habits for law firms",
    category: "Practice Management",
    date: "Mar 1, 2026",
    readTime: "3 min read",
    author: { name: "Practice Team", role: "Practice Management" },
    content: [
      "## Why Time Leaks",
      "Time recorded hours or days after the work is rarely complete. That is not laziness. It is what happens when people work from memory. Memory is imperfect; reconstruction is imprecise.",
      "## Habit 1: Capture at the Point of Work",
      "Start the timer before you pick up the phone. Log the email before you move to the next task. The closer the capture is to the work, the more accurate the description and the less time you will write off in review.",
      "## Habit 2: Use Descriptions that Survive Review",
      "A time entry that says 'Research' will be challenged by a client. One that says 'Research on admissibility of expert evidence re: Nguyen v Blackwood; reviewed Holloway v Meridian [2024] EWCA Civ 000 (fictional) and subsequent Court of Appeal authorities' will not.",
      "## Habit 3: Review Daily, Not Weekly",
      "Reviewing and approving time at the end of each day takes five minutes. Reviewing a week's worth on Friday afternoon takes an hour, and produces lower quality output. Build the five-minute review into your end-of-day routine.",
      "## Habit 4: Set a Minimum Unit",
      "Define the smallest time increment your firm bills (typically six minutes or 0.1 hours). Apply it consistently. The debate about whether a two-minute call is billable disappears when everyone follows the same rule.",
      "## Habit 5: Bill Collaboration Honestly",
      "When two fee-earners work on the same task, both bill their actual time at their own rate. Do not split the work to make the combined figure look smaller. Clients understand parallel work; hidden work erodes trust.",
      "## Habit 6: Use the Running Timer",
      `${N}'s dashboard timer stays visible in the sidebar no matter which page you are on. Start it when you begin a task and stop it when you finish. The description field accepts voice dictation on supported devices.`,
      "## Habit 7: Close the Day's Log Before You Leave",
      "Before you log off, open the time page and confirm that every matter you touched today has a time entry. If anything is missing, add it now, not tomorrow.",
    ],
  },
  "document-vault-setup": {
    title: "Setting up your document vault: a 15-minute guide",
    category: "Tutorial",
    date: "Feb 12, 2026",
    readTime: "3 min read",
    author: { name: "Product Team", role: "Documentation" },
    content: [
      "## Why Version Control Matters for Legal Documents",
      "Legal documents go through many drafts. Without version control, you will inevitably send the wrong version to opposing counsel, or overwrite a negotiated clause with an earlier draft. A version-controlled vault means you always know which document is current and who changed what.",
      "## Step 1: Create Your Folder Templates",
      "Before uploading anything, set up folder templates for each matter type you handle. A litigation template might include: Pleadings, Correspondence, Evidence, Expert Reports, Costs, and Court Orders. A corporate M&A template might include: Due Diligence, Transaction Documents, Board Minutes, Filings, and Completion.",
      "## Step 2: Apply a Naming Convention",
      "Every document should follow the same naming pattern. We recommend: YYYY-MM-DD_MatterRef_DocumentType_Version. For example: 2026-04-15_GV-2026-0124_ParticularsOfClaim_v2.docx. The date prefix ensures alphabetical sort equals chronological sort.",
      "## Step 3: Upload and Tag",
      `Drag and drop files into the relevant matter folder. ${N} accepts any file type. After upload, add tags for document type (Pleading, Correspondence, Evidence) and status (Draft, Signed, Filed). Tags make filtering fast when a matter runs to hundreds of documents.`,
      "## Step 4: Set Access Permissions",
      "By default, all fee-earners on a matter can view and upload documents. You can restrict specific folders (e.g. Costs) to partners only, or grant read-only access to a client who needs to review documents through their portal.",
      "## Step 5: Enable Version Tracking",
      `When you upload a new version of an existing document, ${N} prompts you to link it to the previous version. The full version history is always accessible, and you can compare two versions to see what changed.`,
    ],
  },
  "law-firm-profitability-reports": {
    title: "Which reports actually matter for law firm profitability",
    category: "Billing",
    date: "Jan 28, 2026",
    readTime: "3 min read",
    author: { name: "Finance & Analytics", role: "Business Development" },
    content: [
      "## The Problem with Vanity Metrics",
      "Revenue and headcount feel important, but they tell you little about whether the firm is profitable or which work you should be taking on. Revenue without margin is just turnover.",
      "## Realisation Rate",
      "Realisation rate is the percentage of billed time that is actually collected. A fee-earner who bills £200,000 but collects only £160,000 has an 80% realisation rate. Set a threshold for your firm, and when a fee-earner falls below it, look at pricing, write-offs and client credit risk.",
      "## Utilisation Rate",
      "Utilisation is billable hours as a percentage of available hours. If a fee-earner works 1,800 hours per year and bills 1,260 of them, their utilisation is 70%. Set separate targets for associates and partners, since partners carry more non-billable business development work.",
      "## Matter Profitability (P&L)",
      "The most important number for any matter is its margin: fees collected minus the cost of delivering the work (fee-earner time at cost rate, disbursements, and allocated overhead). A matter that billed £50,000 but cost £45,000 to deliver has a 10% margin, barely worth doing. Matter P&L tells you which clients and practice areas to grow.",
      "## Write-Off Analysis",
      "Every write-off is a management decision. Track them by fee-earner, client, and matter type. If one partner writes off 20% of their time and the average is 8%, look at three things first: poor scoping, pricing below market, or a client relationship problem.",
      "## Aged Debt",
      "Aged debt reports show how long invoices have been outstanding. Sort by debtor, by amount, and by age. Anything over 90 days should have a recovery plan. Anything over 180 days is at material risk of write-off.",
      "## Building Your Monthly Dashboard",
      "Run these five reports at the start of every month: (1) realisation rate by fee-earner, (2) utilisation rate by fee-earner, (3) matter P&L for all matters closed last month, (4) write-off analysis for last month, and (5) aged debt over 60 days. They take 30 minutes to review and tell you everything you need to run the firm.",
    ],
  },
};

export function generateStaticParams() {
  return ALL_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = POSTS[slug];
  if (!post) return { title: "Blog" };
  return {
    alternates: { canonical: `/blog/${slug}/` },
    title: post.title,
    description: post.content[0]?.slice(0, 160) ?? `Read this article on ${SITE_CONFIG.name}.`,
    openGraph: {
      title: post.title,
      description: post.content[0]?.slice(0, 160) ?? `Read this article on ${SITE_CONFIG.name}.`,
      type: "article",
    },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = POSTS[slug];

  if (!post) {
    // For demo slugs without full content, show a placeholder
    return <BlogPostClient post={{
      title: slug.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" "),
      category: "Product",
      date: "Jan 2025",
      readTime: "3 min read",
      author: { name: "Content Team", role: "Content" },
      content: [
        "## Coming Soon",
        "This is a sample article for the template demo. Connect your CMS or add MDX files to populate real content.",
        "The layout demonstrates the blog post reading experience: responsive typography, a table of contents sidebar, and proper spacing for long-form content.",
      ],
    }} />;
  }

  return <BlogPostClient post={post} />;
}
