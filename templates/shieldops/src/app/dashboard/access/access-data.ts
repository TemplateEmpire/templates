/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This file contains sample data for demonstration purposes.
 * Replace all values with your own before publishing.
 * See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

export type Role = "Super Admin" | "Security Analyst" | "SOC Manager" | "Read Only" | "Compliance";
export type Status = "active" | "inactive" | "suspended";

export interface Member {
  name:     string;
  email:    string;
  role:     Role;
  status:   Status;
  mfa:      boolean;
  lastSeen: string;
  initials: string;
}

export const MEMBERS: Member[] = [
  { name:"Marcus Chen",    email:"m.chen@example.com",   role:"Super Admin",      status:"active",    mfa:true,  lastSeen:"2m ago",    initials:"MC" },
  { name:"Sarah Reed",     email:"s.reed@example.com",   role:"SOC Manager",      status:"active",    mfa:true,  lastSeen:"7m ago",    initials:"SR" },
  { name:"James Admin",    email:"j.admin@example.com",  role:"Security Analyst", status:"active",    mfa:true,  lastSeen:"5m ago",    initials:"JA" },
  { name:"Priya Nair",     email:"p.nair@example.com",   role:"Super Admin",      status:"active",    mfa:true,  lastSeen:"1h ago",    initials:"PN" },
  { name:"David Lee",      email:"d.lee@example.com",    role:"Security Analyst", status:"active",    mfa:true,  lastSeen:"3h ago",    initials:"DL" },
  { name:"Anya Petrov",    email:"a.petrov@example.com", role:"Compliance",       status:"active",    mfa:true,  lastSeen:"1d ago",    initials:"AP" },
  { name:"John Doe",       email:"j.doe@example.com",    role:"Read Only",        status:"active",    mfa:false, lastSeen:"2d ago",    initials:"JD" },
  { name:"Alice Vendor",   email:"vendor@example.com",   role:"Read Only",        status:"inactive",  mfa:false, lastSeen:"14d ago",   initials:"AV" },
  { name:"Bob Contractor", email:"bob@example.com",      role:"Security Analyst", status:"suspended", mfa:true,  lastSeen:"30d ago",   initials:"BC" },
];
