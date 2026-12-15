/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This file ships seven illustrative long-form blog articles whose
 * bodies use BRACKETED PLACEHOLDERS for every specific metric and
 * GENERIC CATEGORY NAMES for every third-party tool. The aim is that
 * a developer who ships unedited cannot accidentally publish:
 *   - real vendor names (Okta, Jira, etc.) as if integrated,
 *   - fabricated specific metrics (e.g. "312 campaigns", "84.7% rate")
 *     as substantiable claims under FTC §5,
 *   - false attribution to primary sources (HHS OCR, MITRE, etc.).
 * Replace every bracketed placeholder, every author bio, and every
 * specific assertion with your own verified content before publishing.
 * See DEMO_CONTENT.md for the full policy.
 * ─────────────────────────────────────────────────────────────── */

import { SITE_CONFIG } from "@/config/site";

export type Section =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "callout"; variant: "critical" | "warning" | "info"; title: string; text: string }
  | { type: "code"; lang: string; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] };

export interface Post {
  slug: string;
  tag: string;
  tagClass: string;
  title: string;
  author: string;
  role: string;
  date: string;
  readTime: string;
  sections: Section[];
}

export const POSTS: Post[] = [
  {
    slug: "zero-day-ransomware-detection",
    tag: "Threat Research",
    tagClass: "badge-critical",
    title: "Detecting zero-day ransomware before encryption begins: a deep-dive into behavioural analysis",
    author: "Sarah Mitchell",
    role: "Principal Threat Researcher",
    date: "Feb 28, 2025",
    readTime: "14 min read",
    sections: [
      { type: "p", text: "Our threat research team has reviewed many ransomware campaigns across financial services, healthcare, and critical infrastructure. The finding that changed our detection philosophy: the time between initial access and the first encrypted file can be just a handful of seconds. Signature-based detection is structurally incapable of closing that gap." },
      { type: "h2", text: "The anatomy of a modern ransomware attack" },
      { type: "p", text: "Modern ransomware operators have industrialised their workflows. They use legitimate system tools (LOLBins), encrypt in memory before writing to disk, and deploy multi-threaded encryption engines that can saturate a large network mount in well under a minute. By the time a hash-based detection fires, the damage is done." },
      { type: "p", text: "What attackers cannot hide, however, is behaviour. Regardless of the payload variant, ransomware must enumerate file systems, establish or re-use a key exchange, and perform I/O operations at abnormal rates. These signals are detectable: if you know where to look." },
      { type: "h2", text: "The short-window problem" },
      { type: "callout", variant: "critical", title: "Illustrative finding", text: "In our sample, the majority of ransomware samples began bulk file I/O within a single-digit number of seconds of initial execution. Strains with a pre-loaded kernel driver reduced this further. Replace these figures with your own measurements before publishing." },
      { type: "p", text: "We break the kill chain into four measurable phases: (1) Discovery, process tree maps drives and enumerates directory structures. (2) Key negotiation: a symmetric key is either generated locally or retrieved from a C2 server. (3) Staging: a memory-resident encryption engine is loaded. (4) Execution: files are encrypted sequentially or via worker threads." },
      { type: "p", text: "Phases 1–3 are where behavioural detection has leverage. By the time Phase 4 begins, intervention must be near-instant or it's too late." },
      { type: "h2", text: "Behavioural signals that matter" },
      { type: "ul", items: [
        "File entropy spike: legitimate applications writing to disk produce low-entropy output. Encrypted data is near-maximum entropy (≥7.8 bits/byte). A process writing many high-entropy files in a brief burst is anomalous.",
        "Shadow copy deletion: a large share of ransomware strains delete VSS snapshots via vssadmin.exe or WMI. This is now a near-deterministic pre-cursor.",
        "Abnormal handle acquisition rate: enumerating thousands of file handles in a burst is measurable at the kernel level without needing file content inspection.",
        "Canary file triggering: placing known-content files at the root of every drive and monitoring for unexpected modifications provides a zero-false-positive tripwire.",
        "Process hollowing and injection into trusted processes: most modern strains inject into common system processes. Tracking parent–child process relationships and memory region permissions detects this.",
      ]},
      { type: "h2", text: `How ${SITE_CONFIG.name} implements pre-encryption detection` },
      { type: "p", text: "Our EDR kernel driver instruments file system minifilter callbacks and exposes a streaming telemetry pipeline to our analysis engine. We compute entropy on write buffers before they reach the disk cache, which gives us detection before persistence." },
      { type: "code", lang: "plaintext", text: `[RULE] ransomware.pre_encrypt.v3
condition:
  process.file_writes_per_sec  > 80
  AND file.write_entropy_avg   > 7.6
  AND process.parent_unsigned  = true
  AND NOT process.path IN whitelist.system_writers
action: ISOLATE_PROCESS, SNAPSHOT_MEMORY, ALERT_CRITICAL` },
      { type: "h2", text: "What this means for your SOC" },
      { type: "p", text: "Behavioural detection requires tuning. A rule that fires on every video encoder or backup agent is useless. We recommend a 30-day baselining period per endpoint class before enabling automated isolation. Start with alert-only mode, review false positives, and build your whitelist incrementally." },
      { type: "callout", variant: "info", title: "Actionable takeaway", text: `Enable canary files today: it requires no tuning and adds zero false positives. Place a 0-byte file named _${SITE_CONFIG.name.toLowerCase()}_canary.txt at the root of every mounted volume. Any modification triggers an immediate high-confidence alert.` },
      { type: "p", text: "Ransomware is not a malware problem. It is a response time problem. The organisations that recover quickly are those whose detection-to-isolation pipeline is measured in seconds, not minutes. Behavioural analysis is the only architectural approach that achieves this reliably." },
    ],
  },
  {
    slug: "soc2-automation-guide",
    tag: "Compliance",
    tagClass: "badge-safe",
    title: "The definitive guide to automating SOC2 Type II evidence collection",
    author: "Marcus Chen",
    role: "Head of Compliance Engineering",
    date: "Feb 21, 2025",
    readTime: "9 min read",
    sections: [
      { type: "p", text: "A SOC2 Type II audit can consume hundreds of hours of security and engineering time across a 12-month observation period. In our experience supporting customer audits, the majority of those hours is spent on evidence collection, formatting, and chasing stakeholders for screenshots. Almost none of that work requires human judgement." },
      { type: "h2", text: "Why manual evidence collection is broken" },
      { type: "p", text: "SOC2 auditors require continuous evidence across dozens of controls: access reviews, change management logs, encryption status, vendor assessments, incident records, and more. In a manual workflow, this means quarterly exports from a dozen different systems, reformatted into auditor-specified formats, then cross-referenced to a control mapping spreadsheet. One missed export invalidates that control for the period." },
      { type: "callout", variant: "warning", title: "Common failure mode", text: "A single engineer leaving mid-cycle frequently causes evidence gaps for several controls, requiring expensive remediation or scope limitations in the final audit report." },
      { type: "h2", text: "The five evidence categories you can fully automate" },
      { type: "ol", items: [
        "Access control evidence: pull user access lists, MFA status, and privilege assignments directly from your identity provider (IdP) via API on a daily schedule.",
        "Change management logs: export approved change tickets from your ITSM platform and cross-reference with deployment logs to prove every production change was authorised.",
        "Encryption at rest and in transit, query your cloud provider APIs for key status and TLS certificate inventory automatically.",
        "Vulnerability management: export authenticated scanner results from your vulnerability platform weekly and auto-map to the relevant CC controls.",
        `Incident management: every ${SITE_CONFIG.name} alert with severity ≥ HIGH generates a timestamped, auditor-ready incident record automatically, including response timeline and resolution.`,
      ]},
      { type: "h2", text: "Building your automation pipeline" },
      { type: "p", text: "The key architectural principle is immutability: evidence must be collected at the time it is generated, not reconstructed retrospectively. A log exported 6 months later cannot prove continuous compliance. Use append-only storage (object storage with write-once-read-many semantics, or equivalent) for all evidence artefacts." },
      { type: "code", lang: "yaml", text: `# ${SITE_CONFIG.name} compliance pipeline config
schedule: "0 2 * * *"  # Daily at 02:00 UTC
collectors:
  - type: idp_user_access
    controls: [CC6.1, CC6.2, CC6.3]
    retention_days: 400
  - type: cloud_encryption_status
    controls: [CC6.7]
    regions: [REPLACE_WITH_YOUR_REGIONS]
  - type: incident_records
    controls: [CC7.2, CC7.3, CC7.4]
    min_severity: HIGH
output:
  format: auditor_pdf
  bucket: REPLACE_WITH_YOUR_EVIDENCE_BUCKET
  kms_key: REPLACE_WITH_YOUR_KMS_ARN` },
      { type: "h2", text: "What automation cannot replace" },
      { type: "p", text: "Automation handles evidence collection. It does not replace the judgement required for vendor risk assessments, security awareness training attestations, or board-level policy approvals. These require human sign-off and should be calendared explicitly, ideally with automated reminders 30 and 7 days before the deadline." },
      { type: "callout", variant: "info", title: `Outcomes for ${SITE_CONFIG.name} customers (illustrative)`, text: "Customers using our compliance module typically see a substantial reduction in audit preparation time. The remaining time is spent on auditor Q&A and the genuinely human controls. Replace this with your own substantiated outcome before publishing." },
    ],
  },
  {
    slug: "mitre-attack-coverage",
    tag: "Platform",
    tagClass: "badge-low",
    title: `${SITE_CONFIG.name} MITRE ATT&CK coverage: how we measure it`,
    author: "James Okafor",
    role: "Director of Detection Engineering",
    date: "Feb 14, 2025",
    readTime: "11 min read",
    sections: [
      { type: "p", text: "Coverage claims in the security industry are notoriously unreliable. Vendors quote numbers without defining the denominator, conflate detection with prevention, or count a single telemetry source as covering an entire tactic. We're opening our methodology entirely, including the gaps." },
      { type: "h2", text: "How we define coverage" },
      { type: "p", text: "We use the current MITRE ATT&CK matrix as our baseline. A technique is 'covered' if and only if: (1) we have at least one detection rule mapped to it, (2) that rule has fired at least once in production validation in the last 90 days, and (3) the alert is enriched with enough context for an analyst to triage without additional investigation." },
      { type: "callout", variant: "warning", title: "What we don't count", text: "Techniques where we only have telemetry (visibility) but no alert logic do not count toward coverage. Neither do rules that exist in our library but have never been validated against real-world activity." },
      { type: "h2", text: "Where the gaps are" },
      { type: "p", text: "Our current gaps are concentrated in two areas: (1) Techniques requiring physical access to endpoints. These are out of scope for a cloud-delivered platform by design. (2) Recently-added sub-techniques for which we are still building detection rules." },
      { type: "ul", items: [
        "Hardware-additions techniques: require physical access, out of scope",
        "Recently-added ATT&CK sub-techniques: detection rules in development",
        "On-premises SAML token forgery: limited telemetry available from on-prem deployments",
      ]},
      { type: "h2", text: "Our testing methodology" },
      { type: "p", text: "Every quarter our red team runs adversary-emulation tests against dedicated detection-validation infrastructure. Results feed directly into our coverage dashboard, which maps each test outcome to the relevant technique and updates our published numbers. We commit to updating this dashboard within 30 days of each ATT&CK version release." },
      { type: "code", lang: "bash", text: `# Example: validating an LSASS memory dump technique
# (replace with the adversary-emulation framework you actually use)
emulate-technique T1003.001 --tests 1,2,3 \\
  --timeout 60 \\
  --output ./results/T1003.001.json

# ${SITE_CONFIG.name} validates that the alert fires within SLA
${SITE_CONFIG.name.toLowerCase()} coverage-check \\
  --technique T1003.001 \\
  --expected-alert "credential_access.lsass_dump" \\
  --sla-seconds 30` },
      { type: "h2", text: "Why this matters for your security programme" },
      { type: "p", text: "Coverage metrics help you answer one question for your board: if an attacker uses technique X, do we detect it? The answer should never be 'we think so'. Build a validation programme, define coverage rigorously, and publish the gaps. Transparency on gaps is more valuable than inflated claims. It tells your team exactly where to invest next." },
    ],
  },
  {
    slug: "incident-response-playbooks",
    tag: "SOAR",
    tagClass: "badge-medium",
    title: "Building incident response playbooks that actually work at 3am",
    author: "Priya Nair",
    role: "Senior SOAR Engineer",
    date: "Feb 7, 2025",
    readTime: "7 min read",
    sections: [
      { type: "p", text: "Most IR playbooks are written during business hours by people who are well-rested, have access to colleagues, and can look things up. They are then executed at 3am by a single on-call analyst who is stressed, operating from memory, and dealing with systems behaving unexpectedly. The gap between those two contexts is where incidents become breaches." },
      { type: "h2", text: "The 12 principles of reliable IR playbooks" },
      { type: "ol", items: [
        "Every step must be executable by a junior analyst without team-chat access. Assume no help is available.",
        "Decision points must have explicit criteria. 'Assess the severity' is not a step, 'if affected_hosts > 5 OR data_exfil = true, escalate to P1' is.",
        "All external dependencies (ticketing system, SIEM, cloud console) must have fallback procedures documented inline.",
        "Containment must come before investigation. Speed of containment beats forensic completeness every time.",
        "Every playbook must have a defined owner who reviews it quarterly and has actually run it in a simulation within the last 6 months.",
        "Automation handles repetitive steps; humans make judgement calls. Never automate a decision that requires context.",
        "Include explicit 'stop and reassess' checkpoints, long-running playbooks without checkpoints cause tunnel vision.",
        "Communication templates (stakeholder updates, legal notifications) must be pre-drafted and require only variable substitution.",
        "The playbook must specify exactly when to involve legal counsel and privacy teams. This is non-negotiable for breach scenarios.",
        "Every playbook ends with a 'lessons learned' trigger, automatically open a post-incident review ticket within 24 hours of resolution.",
        "Test playbooks with chaos engineering: deliberately introduce failures in dependent systems and see if the playbook still works.",
        "Version control everything. A playbook that changes without a changelog will cause confusion under pressure.",
      ]},
      { type: "h2", text: "The anatomy of a well-structured playbook" },
      { type: "callout", variant: "info", title: `${SITE_CONFIG.name} playbook templates (illustrative)`, text: "Our SOAR engine ships a library of pre-built playbooks covering the most common alert types. Each follows a standardised structure: trigger conditions, automated enrichment steps, decision tree, containment actions, notification matrix, and post-incident cleanup." },
      { type: "p", text: "The highest-value automation we've seen is in enrichment, the first 10 minutes of an incident should be spent gathering context, not running queries. Automatically pulling asset inventory, recent login history, network topology, and patch status before the analyst even opens the alert can save substantial time per incident. Aggregated across a year, that recovers significant analyst capacity." },
      { type: "h2", text: "The playbook that saves the most incidents" },
      { type: "p", text: `Across the incidents tracked in ${SITE_CONFIG.name}, the single playbook with the highest value-to-complexity ratio is the compromised-credential response. It fires on anomalous authentication events, automatically disables the account in the IdP, revokes active sessions, notifies the user's manager, and creates a ticket, all within seconds of the alert. No human involvement required until investigation begins.` },
    ],
  },
  {
    slug: "kubernetes-security-posture",
    tag: "Cloud Security",
    tagClass: "badge-low",
    title: "Kubernetes security posture management: the 2025 practical guide",
    author: "Daniel Torres",
    role: "Cloud Security Architect",
    date: "Jan 31, 2025",
    readTime: "12 min read",
    sections: [
      { type: "p", text: "Kubernetes misconfigurations account for a sizeable share of cloud security incidents reported to us. The most common finding is not exotic. It's containers running as root, overly permissive RBAC, and network policies that allow unrestricted pod-to-pod communication. The good news: all three are fixable with tooling that exists today." },
      { type: "h2", text: "The five highest-risk misconfigurations" },
      { type: "ol", items: [
        "Containers running as root (UID 0): a container escape in a root-privileged container gives the attacker node-level access. Use runAsNonRoot: true in your security context.",
        "Wildcard RBAC permissions: ClusterRoles with verbs: [\"*\"] or resources: [\"*\"] violate least privilege. Audit with kubectl auth can-i --list for every service account.",
        "Exposed Kubernetes dashboard without authentication: we still see this regularly. It provides cluster-admin access via a browser. Disable it or enforce OIDC.",
        "Default service account token auto-mounting: every pod mounts a service account token by default. For pods that don't need API access, set automountServiceAccountToken: false.",
        "Missing network policies: without explicit NetworkPolicy objects, all pods can communicate with all other pods. Define default-deny ingress and egress policies, then allow only what is needed.",
      ]},
      { type: "h2", text: "Admission control as your last line of defence" },
      { type: "p", text: "Admission webhooks enforce policy at deployment time, not at runtime. This is the correct place to catch misconfigurations before they reach production. A policy that rejects privileged containers at the admission layer prevents the misconfiguration from ever existing in the cluster." },
      { type: "code", lang: "yaml", text: `# Example admission policy (use your preferred admission-controller engine)
apiVersion: REPLACE_WITH_YOUR_POLICY_API/v1
kind: ClusterPolicy
metadata:
  name: disallow-root-containers
spec:
  validationFailureAction: Enforce
  rules:
    - name: check-runAsNonRoot
      match:
        resources:
          kinds: [Pod]
      validate:
        message: "Containers must not run as root."
        pattern:
          spec:
            containers:
              - securityContext:
                  runAsNonRoot: true` },
      { type: "h2", text: "Runtime protection: what admission control misses" },
      { type: "p", text: `Admission control catches known-bad configurations at deploy time. Runtime protection catches unexpected behaviour after deployment: a container that starts making unexpected system calls, spawning shells, or connecting to new external IPs. Use a runtime sensor (your preferred runtime-security tool, or the ${SITE_CONFIG.name} K8s runtime sensor) for this layer.` },
      { type: "callout", variant: "critical", title: "Critical: secure your etcd", text: "etcd stores all cluster state including secrets in base64 (not encrypted by default). Enable encryption at rest for secrets, restrict etcd access to the API server only, and back up etcd to encrypted storage. A compromised etcd is a full cluster compromise." },
      { type: "h2", text: "Building a continuous posture management programme" },
      { type: "p", text: "Posture management is not a one-time audit, clusters change constantly. Run automated configuration checks on every deployment via your CI/CD pipeline, schedule weekly full-cluster scans, and integrate findings directly into your security platform so misconfigurations appear alongside runtime alerts with the same severity taxonomy." },
    ],
  },
  {
    slug: "threat-intel-roi",
    tag: "Threat Intel",
    tagClass: "badge-critical",
    title: "Measuring the ROI of threat intelligence: a framework for security leaders",
    author: "Rachel Kim",
    role: "VP of Security Strategy",
    date: "Jan 24, 2025",
    readTime: "8 min read",
    sections: [
      { type: "p", text: "Threat intelligence programmes consume meaningful budget when you include feeds, analyst time, and tooling. Yet most CISOs cannot quantify what their programme prevents. When the CFO asks 'what did we get for that?' the answer is usually a volume metric ('we ingested millions of IOCs') rather than an outcome metric. That needs to change." },
      { type: "h2", text: "Why volume metrics are misleading" },
      { type: "p", text: "The threat intel industry defaults to volume metrics because they are easy to measure: IOCs ingested, feeds integrated, indicators enriched. But a threat intel programme's value lies entirely in what actions it enables. An IOC that never matches anything in your environment provides zero value, regardless of its source." },
      { type: "callout", variant: "warning", title: "The IOC quality problem (illustrative)", text: "Across the commercial threat-intel feeds we have evaluated, the median hit rate, IOCs that matched actual traffic in customer environments, is a fractional percentage. Most organisations are paying significant sums for signal that is essentially noise for their specific threat profile. Substantiate this with your own measurements before publishing." },
      { type: "h2", text: "A four-metric framework for TI ROI" },
      { type: "ol", items: [
        "Hit rate: what percentage of your IOCs matched real traffic in the last 90 days? A hit rate below 0.01% suggests your feeds are misaligned with your threat profile.",
        "Detection lead time: did your TI detect a threat before it triggered a behavioural alert? If your TI consistently fires after your EDR, you are paying for late confirmation.",
        "Mean time to block: how long between an IOC being added to your TI platform and it being enforced in your controls (firewall, proxy, EDR)? This should be minutes, not hours.",
        "Unique coverage: what percentage of your TI detections are not covered by your other detection layers? If most TI hits are also caught by behavioural rules, your TI is largely redundant.",
      ]},
      { type: "h2", text: "Aligning TI to your actual threat profile" },
      { type: "p", text: "Start with your industry sector and geography. A financial services firm in the UK has a materially different threat profile from a healthcare provider in the US. Generic global feeds will contain thousands of irrelevant indicators for either. Curate feeds based on threat actor groups known to target your sector, and score every feed quarterly against your four metrics." },
      { type: "h2", text: "Presenting ROI to the board" },
      { type: "p", text: "Board-level ROI conversations require translating technical metrics into financial terms. The most effective framing: 'Our threat intel programme blocked X attempts that matched known attack patterns, with an industry incident cost of $Y per event, implying $Z in avoided costs.' Pair this with a 3-year trend to show improvement." },
      { type: "callout", variant: "info", title: `${SITE_CONFIG.name} TI ROI dashboard`, text: "Our threat intelligence module automatically tracks all four metrics, generates quarterly ROI reports in board-ready format, and recommends feed additions or removals based on your specific hit rate and coverage data." },
    ],
  },
  {
    slug: "hipaa-breach-prevention",
    tag: "Compliance",
    tagClass: "badge-safe",
    title: "HIPAA breach prevention in 2025: beyond checkbox compliance",
    author: "Elena Vasquez",
    role: "Healthcare Security Specialist",
    date: "Jan 17, 2025",
    readTime: "10 min read",
    sections: [
      { type: "p", text: "Healthcare data breaches remain a persistent and costly problem, and the average enforcement settlement is non-trivial. Yet many breached organisations had passed their last HIPAA risk assessment. Checkbox compliance is clearly not the same as breach prevention. (Substantiate breach-rate and settlement-cost figures against your own primary sources before publishing, generic industry quotes are not a defence.)" },
      { type: "h2", text: "The gap between HIPAA compliance and security" },
      { type: "p", text: "HIPAA's Security Rule is principles-based, not prescriptive. It requires 'reasonable and appropriate safeguards' without specifying exact controls. This flexibility was intentional: the rule needed to age well. But it creates a situation where two organisations can both be 'HIPAA compliant' while having radically different actual security postures." },
      { type: "callout", variant: "critical", title: "Common breach patterns (illustrative)", text: "Across the healthcare incidents we have supported, the recurring causes are: ransomware via phishing, insider access policy violations, and unsecured cloud storage misconfiguration. All three are preventable with controls beyond minimum HIPAA requirements. Replace this list with your own incident data before publishing." },
      { type: "h2", text: "Five controls that prevent breaches (not just pass audits)" },
      { type: "ol", items: [
        "PHI access logging with behavioural analytics: log every access to ePHI and baseline normal access patterns per role. Flag deviations: a clinician accessing many times their normal daily record volume is a meaningful signal.",
        "Just-in-time access for privileged roles: system administrators should not have standing access to production PHI databases. Implement JIT access with approval workflows and automatic expiry.",
        "Immutable audit logs: HIPAA requires audit log retention, but logs that can be deleted by a compromised admin provide no assurance. Use append-only storage with cryptographic verification.",
        "Encrypted backup with offsite air-gap: ransomware groups specifically target healthcare backups. Maintain at least one backup tier that is network-isolated and cannot be reached by compromised credentials.",
        "Business associate monitoring: a meaningful share of HIPAA breaches originate at a business associate. Your BAAs are only as strong as your vendor security programme. Require annual third-party assurance reports from every BA with PHI access.",
      ]},
      { type: "h2", text: "Responding to a breach: the regulatory clock" },
      { type: "p", text: "HIPAA requires notification to affected individuals within the prescribed window after discovering a breach. Regulators increasingly focus on whether organisations knew about a breach earlier than their reported discovery date, security logs that show anomalous PHI access well before the 'discovery' are a major liability. Continuous monitoring is both a security and legal necessity." },
      { type: "p", text: "When a breach occurs, the first 72 hours are critical: contain the incident, preserve forensic evidence, engage breach counsel, and begin the documentation trail for regulators. Do not make public statements without legal review, and do not delete or modify any system logs, spoliation of evidence dramatically increases enforcement risk." },
      { type: "callout", variant: "info", title: `${SITE_CONFIG.name} HIPAA module`, text: "Our compliance module includes a HIPAA-specific dashboard tracking all required Technical Safeguards controls, with continuous evidence collection, PHI access analytics, and a breach notification workflow that generates regulator-ready documentation automatically." },
    ],
  },
];

export const TAG_CLASSES: Record<string, string> = {
  "badge-critical": "bg-critical text-white",
  "badge-safe":     "bg-safe/15 text-safe border border-safe/30",
  "badge-low":      "bg-info/15 text-info border border-info/30",
  "badge-medium":   "bg-warning/15 text-warning border border-warning/30",
};
