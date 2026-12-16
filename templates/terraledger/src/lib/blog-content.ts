/* DEMO_CONTENT — This file contains fictional placeholder article bodies.
   Replace all prose, headings, and metrics before publishing, or swap the
   whole BLOG_CONTENT lookup for a fetch against your CMS / API. */

/**
 * Blog article bodies keyed by slug. Types live in `./blog-types.ts`.
 * CUSTOMISE: Replace with your API call — e.g. fetch('/api/blog/[slug]')
 */
import type { ArticleContent } from "./blog-types";
import { SITE_CONFIG } from "@/config/site";

export type { ArticleContent, ArticleSection, TocItem } from "./blog-types";

export const BLOG_CONTENT: Record<string, ArticleContent> = {
  "csrd-compliance-guide": {
    toc: [
      { id: "what-is-csrd", label: "What is CSRD?" },
      { id: "timeline", label: "Rollout timeline" },
      { id: "reporting-requirements", label: "What must be reported" },
      { id: "practical-steps", label: "Practical steps" },
      { id: "product-csrd", label: `${SITE_CONFIG.name} and CSRD` },
    ],
    sections: [
      {
        id: "what-is-csrd",
        heading: "What is CSRD?",
        paragraphs: [
          "The Corporate Sustainability Reporting Directive (CSRD) is the EU's landmark regulation replacing the Non-Financial Reporting Directive (NFRD). It represents the most significant overhaul of corporate sustainability disclosure requirements in a generation, expanding scope from roughly 11,000 large public-interest entities to approximately 50,000 EU companies.",
          "It also reaches beyond EU borders. Non-EU companies generating over €150 million in EU-market revenue are in scope, meaning multinationals headquartered in the US, UK, or Asia cannot assume they are exempt.",
          "Reporting must follow the European Sustainability Reporting Standards (ESRS), developed by EFRAG. These standards require a double materiality assessment: you must disclose how sustainability issues affect your business (financial materiality) and how your business affects the environment and society (impact materiality).",
        ],
      },
      {
        id: "timeline",
        heading: "The rollout timeline",
        paragraphs: [
          "CSRD rolls out in waves. Large public-interest entities already subject to NFRD (500+ employees) report for financial year 2024, with first disclosures published in 2025. Large companies not previously in scope (250+ employees, €40M+ turnover, or €20M+ assets) follow for FY2025. Listed SMEs begin for FY2026, with an opt-out until 2028. Non-EU companies with €150M+ EU revenue enter scope for FY2028.",
          "These are hard deadlines. The European Commission has not indicated that extensions are available for the initial cohorts, and enforcement is being built into national law across member states.",
        ],
      },
      {
        id: "reporting-requirements",
        heading: "What must be reported",
        paragraphs: [
          "CSRD requires disclosure across four pillars: Environment, Social, Governance, and Cross-Cutting. Within environment, companies must report Scope 1, Scope 2, and Scope 3 greenhouse gas emissions by activity. Scope 3 is not optional. It is mandatory under ESRS E1.",
          "Beyond emissions, ESRS E1 covers climate transition plans, physical risk exposure, and carbon removal targets. ESRS E2–E5 address pollution, water, biodiversity, and circular economy. ESRS S1 covers your own workforce; S2 covers workers in the value chain. ESRS G1 covers business conduct and anti-corruption.",
          "Each disclosure must include comparative prior-year data and be subject to third-party limited assurance, rising to reasonable assurance by 2028. Your auditor will need access to your underlying data systems, not just your finished report.",
        ],
      },
      {
        id: "practical-steps",
        heading: "Practical steps to prepare",
        paragraphs: [
          "Start with a double materiality assessment. Map potentially material sustainability topics using both impact and financial lenses. This assessment determines which ESRS disclosures are mandatory for your company, not all apply to everyone.",
          "Conduct a data audit. Identify gaps between ESRS requirements and what your current systems capture. Scope 3 is almost always the largest gap: most companies lack primary data for upstream purchased goods and downstream product use.",
          "Invest in tooling early. Manual consolidation across spreadsheets will not meet the audit-trail and version-control requirements of ESRS. You need a system that documents data sources, methodology choices, and calculation logs, and can export them in XBRL-compatible formats for ESEF filing.",
        ],
      },
      {
        id: "product-csrd",
        heading: `How ${SITE_CONFIG.name} supports CSRD compliance`,
        paragraphs: [
          `${SITE_CONFIG.name}'s CSRD module maps your emissions data directly to ESRS E1 disclosure requirements. Every Scope 1, 2, and 3 entry carries an auditable calculation trail: emission factor source, activity data timestamp, methodology version, and reviewer sign-off.`,
          "Our materiality assessment tool guides you through the EFRAG double-materiality workflow, generating a documented matrix your auditor can review. When your first CSRD report is due, your data is export-ready in the formats your assurance provider needs.",
        ],
      },
    ],
  },

  "scope-3-emissions-methodology": {
    toc: [
      { id: "why-scope-3-is-hard", label: "Why Scope 3 is hard" },
      { id: "fifteen-categories", label: "The 15 categories" },
      { id: "methodologies", label: "Three methodologies" },
      { id: "data-quality", label: "Data quality tiers" },
    ],
    sections: [
      {
        id: "why-scope-3-is-hard",
        heading: "Why Scope 3 is so difficult",
        paragraphs: [
          "Scope 3 emissions are all indirect emissions in a company's value chain, upstream from suppliers and downstream from customers using your products. For most companies, Scope 3 represents 70–90% of the total greenhouse gas footprint.",
          "The challenge is structural: you don't control these emissions. You can't install a meter on your supplier's factory floor. You must estimate, and estimation error at the category level is often ±40%. The GHG Protocol Scope 3 Standard explicitly acknowledges this, permitting a tiered approach to data quality from primary supplier data down to spend-based estimates.",
          "This uncertainty is not an excuse to avoid Scope 3. CSRD's ESRS E1, the SBTi, and CDP all require Scope 3 disclosure. The question is not whether to measure. It's which methodology to apply at what stage of your programme maturity.",
        ],
      },
      {
        id: "fifteen-categories",
        heading: "The 15 Scope 3 categories",
        paragraphs: [
          "Upstream categories (1–8): Purchased goods and services (typically the largest for manufacturers and retailers), Capital goods, Fuel and energy-related activities not in Scope 1/2, Upstream transportation and distribution, Waste generated in operations, Business travel, Employee commuting, Upstream leased assets.",
          "Downstream categories (9–15): Downstream transportation and distribution, Processing of sold products, Use of sold products (dominant for automotive, electronics, and energy companies), End-of-life treatment of sold products, Downstream leased assets, Franchises, Investments.",
          "You are not required to report all 15 categories, only those that are relevant and material. The GHG Protocol screening tool helps identify priority categories. For most companies, categories 1, 11, and 4 account for over 80% of total Scope 3 and should be the starting point.",
        ],
      },
      {
        id: "methodologies",
        heading: "The three main methodologies",
        paragraphs: [
          "Spend-based: Multiply supplier spend by an environmentally extended input-output (EEIO) emission factor per unit of spend by sector. This is the fastest and lowest-cost approach, but also the least accurate, typically within an order of magnitude at best. Use it for initial screening, not for target-setting or disclosure.",
          "Activity-based: Use physical activity data (tonnes purchased, kilometres shipped, MWh consumed) multiplied by process-specific emission factors from databases such as Ecoinvent, UK Government GHG Conversion Factors, or US EPA. This is the workhorse methodology, moderate accuracy, scalable, and auditable. Most CSRD filings will rely primarily on activity-based data.",
          "Supplier-specific (primary data): Collect actual verified emission reports directly from suppliers. This is the gold standard and is required under some frameworks, but resource-intensive. Reserve it for your top 10–20 suppliers by emissions contribution, where the data quality improvement justifies the engagement cost.",
        ],
      },
      {
        id: "data-quality",
        heading: "Data quality tiers",
        paragraphs: [
          "The GHG Protocol defines a hierarchy: Tier 1 is primary data (direct measurements or supplier-reported verified data), Tier 2 is secondary data (industry averages, database emission factors specific to a process), and Tier 3 is proxy data (spend-based EEIO models or rough estimates).",
          "CSRD's ESRS E1-6 requires you to disclose the data quality of your Scope 3 calculation and the percentage of spend covered by supplier-specific versus estimated data. Assurance providers are scrutinising this heavily in early CSRD filings.",
          `${SITE_CONFIG.name} tracks data quality at the activity level, automatically flagging categories where Tier 3 data covers a disproportionate share of emissions and recommending supplier engagement priorities for data collection programmes.`,
        ],
      },
    ],
  },

  "carbon-accounting-software": {
    toc: [
      { id: "hidden-cost", label: "The hidden cost" },
      { id: "spreadsheet-problem", label: "Why spreadsheets break" },
      { id: "what-software-does", label: "What good software does" },
      { id: "roi-case", label: "The ROI case" },
    ],
    sections: [
      {
        id: "hidden-cost",
        heading: "The hidden cost of manual carbon tracking",
        paragraphs: [
          "Most ESG programmes start with spreadsheets. It makes sense: you already have Excel, your finance team knows it, and in year one the scope is manageable. Then your disclosure scope expands. Then CSRD arrives. Then your board wants quarterly updates. Then your auditor starts asking for calculation trails.",
          // CUSTOMISE: Replace with a real anonymised case study or a clearly hypothetical example before publishing.
          "By the time most companies realise the spreadsheet approach is broken, they've already spent more on it than the software would have cost. A typical mid-market manufacturer might have dozens of separate spreadsheets feeding their annual GHG report, maintained by different people across multiple regions.",
          "The quarterly close process took six weeks. Three of those weeks were spent reconciling version conflicts between local teams. The remaining three were spent justifying methodology choices to their external assurance provider, choices that had never been documented because they lived in someone's head.",
        ],
      },
      {
        id: "spreadsheet-problem",
        heading: "Why the spreadsheet model always breaks",
        paragraphs: [
          "The failure modes are predictable. Version control collapses when multiple people edit different copies. Emission factors go stale: the UK government updates its conversion factors annually, and spreadsheet users rarely update all instances. Formulas break silently: a reference error in row 847 of a master consolidation sheet can go undetected for quarters.",
          "There is also an audit trail problem. When your assurance provider asks why Scope 2 changed by 18% year-over-year, you need to trace that change to a specific input: a new supplier, a changed grid emission factor, a facility closure. In a spreadsheet system, that trace is often impossible.",
          "As disclosure requirements expand into Scope 3 categories, the model simply cannot scale. Scope 3 category 1 alone can involve thousands of supplier invoices mapped to EEIO emission factors. That's a data engineering problem, not a spreadsheet problem.",
        ],
      },
      {
        id: "what-software-does",
        heading: "What carbon accounting software must do differently",
        paragraphs: [
          "Automation: Connect directly to ERP, procurement, and utility systems to ingest activity data without manual entry. Every tonne of CO₂e should trace back to a source document in a system of record.",
          "Audit trails: Every calculation, every emission factor update, every methodology change must be logged with timestamp, user, and reason. This is not optional under CSRD. It's a requirement for limited assurance.",
          "Versioning and scenario modelling: When regulations change (and they will), you need to restate prior periods. A good platform lets you fork a calculation scenario, apply updated emission factors, and compare results without touching the live dataset.",
        ],
      },
      {
        id: "roi-case",
        heading: "The ROI case for dedicated carbon software",
        paragraphs: [
          "Time savings are the most immediate benefit. Replacing manual consolidation with automated data pipelines typically cuts the quarterly close from weeks to days. At €120/hour for a sustainability analyst and 200 hours saved per quarter, the payback period on most mid-market platforms is under six months.",
          "Accuracy improvements reduce the risk of material misstatements in ESG disclosures, a growing liability concern as CSRD introduces mandatory assurance. One restatement, with associated legal, reputational, and auditor fees, typically costs more than several years of software subscription.",
          `${SITE_CONFIG.name}'s automation pipeline connects to 400+ data sources, from SAP and Oracle to utility APIs and freight carrier databases, and processes Scope 1, 2, and 3 data in a single consolidated ledger with full calculation transparency.`,
        ],
      },
    ],
  },

  "ghg-protocol-explained": {
    toc: [
      { id: "what-is-ghg", label: "What is the GHG Protocol?" },
      { id: "scope-1", label: "Scope 1: direct emissions" },
      { id: "scope-2", label: "Scope 2: purchased electricity" },
      { id: "scope-3", label: "Scope 3: value chain" },
      { id: "why-it-matters", label: "Why it matters" },
    ],
    sections: [
      {
        id: "what-is-ghg",
        heading: "What is the GHG Protocol?",
        paragraphs: [
          "The GHG Protocol Corporate Accounting and Reporting Standard is the world's most widely used greenhouse gas accounting framework. Developed jointly by the World Resources Institute (WRI) and the World Business Council for Sustainable Development (WBCSD), it was first published in 2001 and has since become the foundation on which virtually every other framework is built, CSRD's ESRS, the CDP, the SBTi, and the TCFD all defer to it.",
          "If you're reporting emissions under any major framework, you are almost certainly using GHG Protocol methodology, whether you know it or not. Understanding its structure helps you understand why every framework asks for the same three numbers: Scope 1, Scope 2, and Scope 3.",
        ],
      },
      {
        id: "scope-1",
        heading: "Scope 1: direct emissions",
        paragraphs: [
          "Scope 1 covers all greenhouse gas emissions from sources your organisation owns or directly controls. There are four source types: stationary combustion (boilers, furnaces, and generators at your facilities), mobile combustion (company-owned vehicles, forklifts, and aircraft), process emissions (industrial processes that release GHGs as a by-product, cement kilns, chemical reactors, refrigerant systems), and fugitive emissions (unintentional releases from equipment or storage, particularly relevant in oil and gas and HVAC).",
          "Scope 1 is typically the easiest scope to measure because you have direct access to the sources. Fuel purchase records and utility bills provide a reliable starting point, and process-level metering is achievable for all major source categories.",
        ],
      },
      {
        id: "scope-2",
        heading: "Scope 2: purchased electricity",
        paragraphs: [
          "Scope 2 covers indirect emissions from the generation of electricity, steam, heat, or cooling you purchase but don't produce. The emissions physically occur at the power plant, but they are attributed to you as the purchaser.",
          "The GHG Protocol defines two Scope 2 accounting methods. The location-based method uses average grid emission factors for your region. The market-based method uses emission factors from your specific electricity contracts, renewable energy certificates (RECs), power purchase agreements (PPAs), or supplier-specific factors.",
          "For CSRD and CDP disclosure, both methods are required. The difference between them tells stakeholders whether your renewable electricity claims reflect real additionality or are based on grid-average accounting.",
        ],
      },
      {
        id: "scope-3",
        heading: "Scope 3: the value chain",
        paragraphs: [
          "Scope 3 covers all other indirect emissions in your value chain, everything upstream from suppliers and downstream from customers using your products. This typically represents 70–90% of a company's total footprint.",
          "The GHG Protocol organises Scope 3 into 15 categories, split between upstream (1–8) and downstream (9–15). Each has its own measurement guidance covering purchased goods, business travel, use of sold products, and investments. For most companies, just three categories account for the majority of total Scope 3 emissions.",
          "Scope 3 reporting is voluntary under the original GHG Protocol standard but mandatory under CSRD's ESRS E1 and required for SBTi validation. The direction of travel is clear: Scope 3 is rapidly becoming the default expectation for serious ESG disclosure.",
        ],
      },
      {
        id: "why-it-matters",
        heading: "Why the GHG Protocol is the foundation of everything",
        paragraphs: [
          "Every major reporting framework defers to GHG Protocol methodology for emissions accounting. ESRS E1 mandates it explicitly. The CDP questionnaire is structured around it. SBTi validation requires GHG Protocol-aligned baselines. Even voluntary frameworks like the VCMI and PCAF build on it.",
          "For your finance team, think of the GHG Protocol like IFRS for financial reporting: it's the accounting standard that makes different companies' disclosures comparable. Without it, a Scope 3 number from Company A and Company B would be impossible to compare because they might use different boundary definitions or methodologies for the same categories.",
          "Mastering the GHG Protocol structure, even at a conceptual level, is the single most valuable investment a sustainability or finance professional can make. Everything else in ESG reporting follows from it.",
        ],
      },
    ],
  },

  "net-zero-roadmap": {
    toc: [
      { id: "definitions", label: "Net zero vs carbon neutral" },
      { id: "why-commitments-fail", label: "Why commitments fail" },
      { id: "five-steps", label: "5 steps to a credible roadmap" },
      { id: "sbti-targets", label: "SBTi vs internal targets" },
      { id: "c-suite", label: "Getting C-suite buy-in" },
    ],
    sections: [
      {
        id: "definitions",
        heading: "Net zero vs carbon neutral: why the distinction matters",
        paragraphs: [
          '"Net zero" and "carbon neutral" are often used interchangeably in boardrooms and press releases. They are not the same, and conflating them is a significant credibility risk under increasing regulatory scrutiny.',
          "Carbon neutrality means offsetting all of your emissions with carbon credits in the current period. You don't have to reduce anything. You can keep emitting and keep buying credits. Many current corporate claims are based entirely on offset purchases, often from projects of questionable additionality.",
          "Net zero, as defined by the SBTi Net-Zero Standard, requires reducing absolute emissions across all scopes by at least 90% from a base year before 2050, with residual emissions neutralised by permanent carbon removal. Offsets are permitted only for residual emissions, not as a substitute for reduction. The EU Green Claims Directive and FTC Green Guides updates both target misleading carbon neutrality claims directly.",
        ],
      },
      {
        id: "why-commitments-fail",
        heading: "Why most net-zero commitments lack credibility",
        paragraphs: [
          // CUSTOMISE: Replace with a verified citation before publishing. The percentage figure is illustrative; verify current data from primary sources (e.g. Net Zero Tracker, CDP, IPCC).
          "Research by climate policy analysts has found that many net-zero commitments by large companies cover only a fraction of their actual emissions. The gaps are systemic: Scope 3 exclusions, no near-term interim targets, vague language on offsetting, and no published reduction pathways.",
          "The absence of interim targets is the most common failure. A 2050 net-zero pledge with no 2030 milestone is not a plan. It's a press release. Credible roadmaps require at minimum a 2030 target (typically 42–50% absolute reduction under a 1.5°C pathway) and a detailed plan for at least the first five years.",
          "Scope 3 exclusions are the second most common gap. If a consumer goods company commits to net zero but excludes category 11 (use of sold products), which may represent 80% of lifecycle emissions, the commitment is structurally empty.",
        ],
      },
      {
        id: "five-steps",
        heading: "5 steps to a credible net-zero roadmap",
        paragraphs: [
          "Step 1: Establish a complete baseline: Measure all material Scope 1, 2, and 3 categories for your base year, with no exclusions without documented justification. Your baseline is the foundation; a weak baseline produces a worthless roadmap.",
          "Step 2: Set science-aligned targets: Use the SBTi target-setting tool or commission a pathway analysis aligned with the 1.5°C scenario. Set near-term (2030) and long-term (2050) targets covering all scopes.",
          "Step 3: Build a reduction pathway: Map every significant reduction initiative, energy efficiency, fuel switching, renewable procurement, supplier engagement, product redesign, to specific emission categories and years. If the sum doesn't reach your target, you have a gap to close.",
          "Step 4: Define an offset strategy: Be explicit about which carbon credit standards you will use, and how you will transition from avoidance credits to permanent removal credits over time. Permanent removal must cover residual emissions by 2050.",
          `Step 5: Disclose and report annually: Publish your roadmap, update it each year, and report progress against interim targets. Use ${SITE_CONFIG.name}'s roadmap tracking module to automate progress reporting and flag when reduction initiatives fall behind schedule.`,
        ],
      },
      {
        id: "sbti-targets",
        heading: "SBTi vs internal targets",
        paragraphs: [
          "The SBTi provides third-party validation that your targets are aligned with climate science. Validation costs approximately €5,000–€15,000 depending on company size and scope complexity, and typically takes 3–6 months. In return, you gain the SBTi badge, currently the most credible signal in corporate climate commitments.",
          "Not every company needs SBTi validation. If your primary driver is internal efficiency or investor reporting, a well-documented internal target aligned with a recognised sector pathway may be sufficient. However, if you are a public company, face B2B procurement requirements from large developers with SBTi commitments, or are preparing for CSRD disclosure, validation significantly reduces scrutiny risk.",
        ],
      },
      {
        id: "c-suite",
        heading: "Engaging the C-suite",
        paragraphs: [
          "The single biggest obstacle to credible net-zero roadmaps is not technical. It is organisational. Sustainability teams can build the baseline and the pathway, but the C-suite must own the targets, allocate the capital, and integrate climate performance into executive compensation.",
          "Frame the business case in financial terms: EU ETS carbon pricing risk applied to your Scope 1 inventory, CSRD assurance and compliance costs, customer revenue at risk from enterprise developers with Scope 3 supplier requirements, and the cost-of-capital premium that ESG-rated companies command.",
          `${SITE_CONFIG.name}'s executive dashboard translates your emissions data into financial risk exposure, making the investment case for net-zero quantitative, not qualitative.`,
        ],
      },
    ],
  },

  "supply-chain-decarbonization": {
    toc: [
      { id: "scope-3-upstream", label: "Why upstream dominates" },
      { id: "supplier-engagement", label: "Supplier engagement" },
      { id: "sbti-flag", label: "SBTi FLAG initiative" },
      { id: "practical-tools", label: "Practical tools" },
      { id: "product-supply-chain", label: `${SITE_CONFIG.name} supply chain` },
    ],
    sections: [
      {
        id: "scope-3-upstream",
        heading: "Why upstream supply chain dominates your footprint",
        paragraphs: [
          "For most manufacturers, retailers, and consumer goods companies, upstream supply chain (Scope 3 category 1: purchased goods and services) represents 60–90% of total greenhouse gas emissions. Every product you buy carries embodied carbon from the energy, materials, and processes used to make it.",
          "This creates an uncomfortable reality: even if you power your operations with 100% renewables and electrify your entire fleet, you may have reduced only 10–30% of your actual footprint. The remaining 70–90% lies in decisions made by thousands of suppliers you may have never visited.",
          "This is not a reason for despair. It is a reason for strategy. Because Scope 3 category 1 is also where the largest absolute reductions are achievable. A 10% reduction in your top supplier's emissions intensity can outweigh years of internal efficiency improvements.",
        ],
      },
      {
        id: "supplier-engagement",
        heading: "Supplier engagement strategy",
        paragraphs: [
          "Effective supply chain decarbonisation starts with tiering. You likely have hundreds of suppliers, but a Pareto analysis will show that 20% account for 80% of your Scope 3 category 1 emissions. Focus engagement resources there first.",
          "For top-tier suppliers by emissions contribution, the goal is primary data: actual verified emission reports, ideally GHG Protocol-aligned and third-party assured. This requires relationship-building, not just questionnaires. Consider co-funding audits, offering data platform access, and integrating emission performance into procurement scoring.",
          "For the long tail of suppliers, the CDP Supply Chain programme provides a structured questionnaire framework used by over 27,000 companies. Participating developers represent over US$7 trillion in purchasing power. For many small suppliers, responding to CDP is their first serious engagement with GHG accounting.",
        ],
      },
      {
        id: "sbti-flag",
        heading: "The SBTi FLAG initiative",
        paragraphs: [
          "For companies in food, agriculture, forestry, and land-use-intensive industries, the SBTi's Forest, Land, and Agriculture (FLAG) guidance introduces sector-specific targets requiring accounting for land-use change emissions and setting separate land-based mitigation targets alongside standard science-based targets.",
          "FLAG is particularly critical for food and beverage, paper and packaging, and agriculture companies, where Scope 3 category 1 emissions from agricultural inputs represent the majority of the corporate footprint. FLAG targets require engagement with Tier 2 and Tier 3 suppliers, commodity traders and raw material producers.",
          "The practical implication: if you sell into a company committing to FLAG targets, they will be requesting detailed land-use and agricultural emissions data. Building that data infrastructure now, rather than when the request arrives, gives you a competitive advantage in procurement.",
        ],
      },
      {
        id: "practical-tools",
        heading: "Practical tools: CDP, supplier scorecards, and incentives",
        paragraphs: [
          "The CDP Supply Chain programme is the most widely adopted supplier engagement tool. Member companies send CDP questionnaires to their supply chains annually. Suppliers respond with emissions data, reduction targets, and governance information. CDP aggregates and scores responses, giving developers a standardised view of supplier climate performance.",
          "Supplier scorecards integrate climate performance into procurement decisions. Leading companies are tying supplier renewal decisions and preferred-vendor status to emissions intensity improvements, creating a direct financial incentive for suppliers to invest in decarbonisation.",
          "Green procurement clauses are emerging in supplier contracts: requirements to maintain SBTi-validated targets, provide annual verified GHG reports, and meet minimum emissions intensity thresholds by specific dates. Your legal and procurement teams should be involved in designing these clauses to ensure they are measurable and enforceable.",
        ],
      },
      {
        id: "product-supply-chain",
        heading: `${SITE_CONFIG.name}'s supply chain module`,
        paragraphs: [
          `${SITE_CONFIG.name}'s Supply Chain module provides an end-to-end platform for Scope 3 category 1 data collection and supplier engagement. Suppliers receive a branded data portal where they can submit verified emissions reports, upload third-party assurance certificates, and track their own progress against your requirements.`,
          "The platform automatically maps supplier data to your Scope 3 inventory, replacing spend-based estimates with primary data where available and flagging remaining estimation gaps. You can view supply chain emissions on a per-supplier, per-commodity, and per-region basis.",
          "Supplier scorecards are auto-generated based on data quality, emissions intensity trends, and alignment with your net-zero targets, giving your procurement team actionable intelligence for vendor selection and contract renewal decisions.",
        ],
      },
    ],
  },

  "esg-reporting-automation": {
    toc: [
      { id: "state-of-esg", label: "State of ESG reporting" },
      { id: "ai-capabilities", label: "What AI can do now" },
      { id: "ai-limits", label: "What AI cannot do yet" },
      { id: "tech-stack", label: "The emerging tech stack" },
      { id: "product-automation", label: `${SITE_CONFIG.name} automation` },
    ],
    sections: [
      {
        id: "state-of-esg",
        heading: "The state of ESG reporting today",
        paragraphs: [
          "Despite the explosion of ESG frameworks and the growth of the sustainability consulting industry, most corporate ESG reports are still produced the same way they were ten years ago: manually. Analysts extract data from multiple systems, clean it in spreadsheets, cross-check it against prior periods, and hand it to a consultant who writes the narrative sections.",
          "The average Fortune 500 company spends an estimated 5,000–10,000 staff-hours per year on ESG data collection and reporting before external consulting fees. For mid-market companies navigating CSRD for the first time, the equivalent burden in year one is even higher proportionally.",
          "The problem is not that people are inefficient. It is that the data infrastructure underlying most ESG programmes was never designed for the reporting requirements now imposed on it. Operational data lives in ERPs, utility portals, HR systems, and logistics platforms. Each requiring manual extraction and transformation before it can feed an emissions inventory.",
        ],
      },
      {
        id: "ai-capabilities",
        heading: "What AI can do now",
        paragraphs: [
          "Data extraction from unstructured documents: AI models combining large language models with OCR can extract structured emissions and energy data from supplier PDFs, utility bills, freight invoices, and audit reports with accuracy rates that rival manual extraction. This alone can eliminate dozens of analyst hours per reporting cycle.",
          "Anomaly detection: Machine learning models trained on historical emissions data can flag statistical anomalies, a sudden 40% spike in Scope 1 from a specific facility, that likely represent data errors rather than real operational changes. This dramatically reduces time spent on data quality review.",
          "Narrative generation: Large language models can draft disclosure text from structured data inputs, converting emissions tables into first-draft TCFD climate risk sections or CSRD ESRS E1 narrative text. The drafts require expert review and editing, but reduce writing time by 60–70% in controlled tests.",
        ],
      },
      {
        id: "ai-limits",
        heading: "What AI cannot do yet",
        paragraphs: [
          "Expert judgment on materiality is not automatable. The double materiality assessment required by CSRD requires structured stakeholder engagement, sector knowledge, and documented reasoning. AI can assist with research and drafting, but the judgments must be made by humans who are accountable for them.",
          "Verified primary data collection cannot be automated end-to-end. AI can streamline extraction and quality-checking, but obtaining, verifying, and assuring primary supplier data still requires human relationships, contractual agreements, and third-party assurance engagements.",
          "Regulatory interpretation changes too quickly for AI to be relied upon as a sole compliance source. ESRS are updated continuously; SBTi guidance evolves; new sectoral frameworks emerge. AI-generated compliance advice requires ongoing validation against current regulatory texts.",
        ],
      },
      {
        id: "tech-stack",
        heading: "The emerging ESG automation tech stack",
        paragraphs: [
          "The architecture taking shape across leading ESG platforms combines four layers: data connectors (APIs and automated extracts from ERP, utility, logistics, and HR systems), a transformation layer (normalising disparate formats into a standardised emissions ledger), an AI layer (anomaly detection, document extraction, narrative drafting), and an audit and disclosure layer (calculation documentation, version control, XBRL tagging for ESEF filing, and assurance-ready exports).",
          "The key differentiator between platforms is the depth of the connector library and the quality of the audit trail. Regulators and assurance providers are not impressed by AI-generated narratives. They are impressed by clean, traceable data that can be audited at the transaction level.",
          "Integration with existing enterprise systems is critical. A platform that requires manual CSV exports from your ERP is not automation. It is digitised manual entry. True automation requires direct API connections with event-driven data ingestion.",
        ],
      },
      {
        id: "product-automation",
        heading: `${SITE_CONFIG.name}'s automation pipeline`,
        paragraphs: [
          `${SITE_CONFIG.name}'s automation pipeline connects directly to SAP, Oracle, NetSuite, Sage, and 400+ other data sources via certified API integrations. Activity data flows into the emissions ledger automatically. No CSV exports, no manual field mapping.`,
          "Our AI document extraction engine processes supplier PDF reports, utility statements, and freight invoices, converting unstructured data into structured activity records with source document references. Every extracted record links back to its source for auditor access.",
          "The disclosure automation layer generates first-draft CSRD ESRS E1 narrative sections, TCFD climate risk disclosures, and CDP response text from your live emissions data, saving hundreds of hours of writing and reformatting while maintaining the expert review step that regulators require.",
        ],
      },
    ],
  },
};
