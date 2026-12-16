/**
 * SpendArc — Settings Mock Data
 * All data is fictional. Replace with your API calls.
 */

export const USER_PROFILE = {
  firstName: "Alex",
  lastName: "Rivera",
  email: "alex@example.com",
  jobTitle: "CFO",
  initials: "AR",
  shortName: "Alex R.",
  fullName: "Alex Rivera",
} as const;

export const TEAM_MEMBERS = [
  { name: "Alex Rivera", email: "alex@example.com", role: "Admin", initials: "AR" },
  { name: "Jordan Lim", email: "jordan@example.com", role: "Finance", initials: "JL" },
  { name: "Casey Nguyen", email: "casey@example.com", role: "Member", initials: "CN" },
  { name: "Morgan Blake", email: "morgan@example.com", role: "Member", initials: "MB" },
] as const;
