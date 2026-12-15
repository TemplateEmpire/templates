/* DEMO_CONTENT
 * Fictional blog posts (titles, bodies, author names) used to populate
 * the /blog index and article pages. Replace before production use.
 */
import { SITE_CONFIG } from '@/config/site';
import type { BlogPost } from './mock-data';

export const MOCK_BLOG_POSTS: BlogPost[] = [
  {
    slug: "telehealth-hipaa-compliance",
    title: "HIPAA Compliance in Telehealth: What Every Care Team Needs to Know",
    excerpt:
      "Delivering care remotely introduces unique regulatory obligations. Here's how modern telehealth platforms close the compliance gap without slowing clinical workflows.",
    author: "Dr. Sarah Chen",
    date: "2024-11-15",
    readTime: 8,
    category: "Compliance",
    content: `The Health Insurance Portability and Accountability Act remains the cornerstone of patient data protection in the United States, and its requirements don't diminish in a virtual care setting. They become more complex. When a provider conducts a video consultation, every element of that encounter (the video feed, the chat transcript, any shared clinical documents) qualifies as Protected Health Information (PHI) and must be handled according to HIPAA's Privacy and Security Rules.

The Security Rule, in particular, demands that covered entities implement administrative, physical, and technical safeguards for electronic PHI. In a telehealth context, this means choosing platforms with end-to-end encryption, enforcing multi-factor authentication for provider logins, and maintaining comprehensive audit logs of who accessed what data and when. Business Associate Agreements (BAAs) must be in place with every third-party vendor who touches PHI, including video conferencing providers, cloud storage services, and even scheduling platforms.

One area that often catches organizations off guard is the patient consent workflow. Patients must be informed about the modality of their care, the risks and benefits of telehealth, and their right to receive care in person instead. Documenting this consent, and making it accessible for audit, is not optional. Modern telehealth platforms like ${SITE_CONFIG.name} embed consent capture directly into the patient onboarding flow, generating timestamped records that satisfy both HIPAA and state-specific telehealth consent statutes.`,
  },
  {
    slug: "patient-portal-ux-design",
    title: "Designing Patient Portals That Patients Actually Use",
    excerpt:
      "Most patient portals have dismal engagement rates. We examined what separates the top 10% from the rest, and the answers surprised us.",
    author: "Dr. Amara Diallo",
    date: "2024-10-28",
    readTime: 6,
    category: "UX & Design",
    content: `Patient portal adoption rates tell a sobering story: despite federal mandates requiring certified EHR systems to include them, industry surveys consistently find that fewer than 30% of patients who are offered portal access actually use it regularly. The problem isn't awareness: it's experience. Portals designed around clinical workflows rather than patient mental models create friction at every step, from the initial registration email to the act of reading a lab result.

The highest-performing portals share a set of design principles that prioritize task completion over information density. When a patient logs in, their most time-sensitive actions (viewing new test results, messaging their care team, confirming an upcoming appointment) should be reachable within one click from the landing screen. This sounds obvious, but most portal homepages lead with navigation menus and administrative notices rather than personalized, actionable content.

Trust and clarity are equally important drivers of engagement. Patients frequently report anxiety when they receive notification that a lab result is available but must navigate multiple screens to understand what the result means. Contextual health literacy tools, plain-language explanations, reference ranges displayed visually, and the ability to submit a question directly to the ordering provider, transform a potentially distressing experience into an empowering one. ${SITE_CONFIG.name}'s patient portal was designed with these principles as its foundation, co-created with patient advocacy groups over an 18-month discovery process.`,
  },
  {
    slug: "ehr-integration-guide",
    title: "EHR Integration Without the Headaches: A Practical Guide for Clinics",
    excerpt:
      "FHIR R4 has changed the integration landscape, but the path from API documentation to live data exchange is still full of pitfalls. Here's how to avoid them.",
    author: "Dr. James Okafor",
    date: "2024-10-05",
    readTime: 10,
    category: "Technology",
    content: `The promise of interoperability in healthcare has been decades in the making, and the HL7 FHIR R4 standard, mandated by CMS for certified health systems, finally gives developers a stable, RESTful foundation to build on. But understanding the specification and navigating a production EHR integration are two different challenges entirely. Different vendors implement FHIR with varying degrees of fidelity to the core standard, and the gaps between them can absorb months of engineering effort if not anticipated upfront.

The most common integration failure mode is underestimating the complexity of patient matching. FHIR resources are referenced by internal identifiers that differ across systems, and without a robust Master Patient Index strategy, you risk creating duplicate patient records or, worse, merging data from different individuals. Before writing a single line of integration code, invest time in documenting your patient matching rules: which demographic fields will serve as primary identifiers, how you'll handle partial matches, and what your escalation path is for ambiguous cases.

OAuth 2.0 with SMART on FHIR is the authentication standard that governs EHR API access, and getting your application registered in a production EHR sandbox typically requires weeks of compliance review. Start this process early: at least two months before your planned go-live date. ${SITE_CONFIG.name} ships with pre-built FHIR R4 connectors for leading EHR platforms, with a managed authentication layer that handles token refresh, scope negotiation, and audit logging out of the box, reducing typical integration timelines from months to days.`,
  },
  {
    slug: "clinical-workflow-automation",
    title: "Clinical Workflow Automation: Where AI Helps and Where It Doesn't",
    excerpt:
      "Not every clinical task benefits from automation. A framework for deciding where technology should amplify, not replace, clinical judgment.",
    author: "Dr. Rachel Ng",
    date: "2024-09-18",
    readTime: 7,
    category: "Clinical Operations",
    content: `The conversation around AI in healthcare has oscillated between hyperbole and skepticism, rarely landing on the nuanced middle ground where most of the real opportunity lies. The most successful clinical automation projects we've observed don't attempt to replicate physician decision-making. They eliminate the administrative burden that consumes nearly 30% of a clinician's working day, freeing cognitive bandwidth for the judgment-intensive work that technology genuinely cannot replace.

Medication prior authorization is a perfect example. A clinician submitting a prior auth request for a specialty drug currently navigates an average of 17 steps across multiple payer portals, taking 20–45 minutes per request. This is precisely the kind of rules-based, data-heavy task where automation delivers unambiguous value: the AI doesn't make a clinical decision. It assembles the clinical documentation the payer requires and routes it appropriately. Clinicians at practices using automated prior auth workflows report reclaiming two to four hours per week, time that is overwhelmingly redirected toward direct patient care.

The caution zone is clinical decision support, AI tools that surface diagnostic recommendations or flag potential drug interactions in real time. These tools can reduce errors, but they also carry a well-documented automation bias risk: providers may defer to algorithmic recommendations over their own clinical assessment, particularly when fatigued. Best-in-class implementations present AI suggestions as one input among many, with clear provenance (which data points drove the alert), configurable sensitivity thresholds, and mandatory documentation when a provider overrides a recommendation. ${SITE_CONFIG.name}'s workflow automation suite was designed with this distinction built in: high-confidence administrative tasks run silently in the background, while any output touching clinical judgment surfaces to the provider explicitly.`,
  },
];

