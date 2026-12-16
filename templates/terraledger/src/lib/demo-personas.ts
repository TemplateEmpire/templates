/* DEMO_CONTENT — Single source of truth for every fictional persona in the kit.
   Every name that appears in a blog byline, testimonial, About-page team card,
   or dashboard placeholder MUST be drawn from this file.
   CUSTOMISE: Replace every field with real people before publishing. */

export interface DemoPersona {
  initials: string;
  color: string;
  name: string;
  role: string;
  bio?: string;
}

// Canonical team pool — shared by About page, blog bylines, and dashboard placeholders.
// All blog author names must reference entries in this list so a single find-replace
// on team names propagates to every surface.
export const DEMO_TEAM = [
  {
    initials: 'DP',
    color: 'bg-[color:var(--scope-1)]',
    name: 'Daniel Park',
    role: 'Co-founder & CEO',
    bio: 'Former climate-risk lead at a global reinsurer. Built TerraLedger after watching disclosure teams drown in spreadsheets.',
  },
  {
    initials: 'MR',
    color: 'bg-[color:var(--scope-2)]',
    name: 'Marcus Reid',
    role: 'Co-founder & CTO',
    bio: 'Ex-data-infrastructure engineer. Designed the emissions ledger and the calculation-transparency layer.',
  },
  {
    initials: 'AO',
    color: 'bg-[color:var(--energy-manufacturing)]',
    name: 'Amara Osei',
    role: 'Head of Customer Success',
    bio: 'Ten years guiding enterprise sustainability teams through CSRD and CDP reporting cycles.',
  },
  {
    initials: 'LD',
    color: 'bg-[color:var(--energy-diesel)]',
    name: 'Léa Dubois',
    role: 'Head of Partnerships',
    bio: 'Builds the integration and registry network. Previously led ecosystem partnerships at an ESG data provider.',
  },
  {
    initials: 'JW',
    color: 'bg-[color:var(--scope-2)]',
    name: 'Jonas Weber',
    role: 'Head of Climate Science',
    bio: 'Carbon-accounting methodologist. Owns emission-factor sourcing and GHG Protocol alignment.',
  },
  {
    initials: 'YT',
    color: 'bg-[color:var(--energy-diesel)]',
    name: 'Yuki Tanaka',
    role: 'Head of Engineering',
    bio: 'Leads the product engineering team. Shipped the real-time Sankey visualisations and CSRD report generator.',
  },
] as const satisfies DemoPersona[];

// Derive a name+role ref from DEMO_TEAM so renaming a persona in one place
// propagates to every surface automatically.
function teamRef(name: string): Pick<DemoPersona, 'name' | 'role'> {
  const m = (DEMO_TEAM as readonly DemoPersona[]).find((p) => p.name === name);
  if (!m) throw new Error(`demo-personas: no team member named "${name}"`);
  return { name: m.name, role: m.role };
}

// Blog-author shorthand — derived from DEMO_TEAM, not duplicated.
// Import this in emissions-data.ts blog post metadata.
export const BLOG_AUTHORS = {
  leaDubois:  teamRef('Léa Dubois'),
  jonasWeber: teamRef('Jonas Weber'),
  amaraOsei:  teamRef('Amara Osei'),
  danielPark: teamRef('Daniel Park'),
  marcusReid: teamRef('Marcus Reid'),
  yukiTanaka: teamRef('Yuki Tanaka'),
};
