/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This file contains sample data for demonstration purposes.
 * Replace all values with your own before publishing.
 * See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

export type LogAction = "AUTH" | "CONFIG" | "THREAT" | "ADMIN" | "DATA";

export interface AuditEntry {
  id:      string;
  time:    string;
  user:    string;
  action:  LogAction;
  resource:string;
  detail:  string;
  ip:      string;
  outcome: "success" | "failure" | "warning";
  diff?:   { before: string; after: string };
}

export const LOGS: AuditEntry[] = [
  { id:"AUD-9901", time:"04:07:42", user:"j.admin@example.com",  action:"THREAT", resource:"Alert ALT-7821",        detail:"Escalated ransomware alert to incident response team",       ip:"10.0.1.5",   outcome:"success" },
  { id:"AUD-9900", time:"04:01:18", user:"s.reed@example.com",   action:"AUTH",   resource:"Dashboard",             detail:"SSO login via SAML: MFA verified",                         ip:"82.31.44.9",  outcome:"success" },
  { id:"AUD-9899", time:"03:58:33", user:"system",               action:"CONFIG", resource:"Firewall Rule R-247",    detail:"Auto-block rule triggered for IOC 91.234.x.x",              ip:"system",      outcome:"success",
    diff: { before: '{"action":"allow"}', after: '{"action":"block","ttl":86400}' }},
  { id:"AUD-9898", time:"03:47:21", user:"j.doe@example.com",    action:"DATA",   resource:"s3://prod-backups",     detail:"Bulk read access, 4.2 GB, flagged anomalous",             ip:"10.0.2.14",  outcome:"warning" },
  { id:"AUD-9897", time:"03:44:05", user:"m.chen@example.com",   action:"ADMIN",  resource:"User admin@example.com",detail:"Forced MFA re-enrolment after brute-force detection",       ip:"10.0.1.2",   outcome:"success" },
  { id:"AUD-9896", time:"03:31:50", user:"unknown",           action:"AUTH",   resource:"API Gateway",        detail:"12 failed API key authentication attempts, rate limited",   ip:"185.220.x.x", outcome:"failure" },
  { id:"AUD-9895", time:"03:18:44", user:"a.petrov@example.com", action:"CONFIG", resource:"SOC2 Control CC6.1", detail:"Evidence record updated: quarterly access review complete", ip:"10.0.1.8",   outcome:"success" },
  { id:"AUD-9894", time:"03:05:12", user:"system",            action:"THREAT", resource:"Threat Feed",        detail:"1,247 new IOCs ingested from 3 intelligence sources",       ip:"system",      outcome:"success" },
  { id:"AUD-9893", time:"02:52:39", user:"d.lee@example.com",    action:"ADMIN",  resource:"SOAR Playbook #12",  detail:"Playbook 'Ransomware Response' modified: trigger updated",  ip:"10.0.1.7",   outcome:"success",
    diff: { before: '{"trigger":"file_delete"}', after: '{"trigger":"vss_delete|file_delete"}' }},
  { id:"AUD-9892", time:"02:41:18", user:"p.nair@example.com",   action:"CONFIG", resource:"SIEM Retention",     detail:"Log retention policy changed from 90 days to 365 days",     ip:"10.0.1.3",   outcome:"success",
    diff: { before: '{"days":90}', after: '{"days":365}' }},
];
