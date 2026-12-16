/**
 * SpendArc — Analytics Mock Data
 * All data is fictional. Replace with your API calls.
 */

export const MONTHLY_SPEND = [
  { month: "Jul", value: 84200 },
  { month: "Aug", value: 91500 },
  { month: "Sep", value: 78800 },
  { month: "Oct", value: 105300 },
  { month: "Nov", value: 97100 },
  { month: "Dec", value: 128430 },
  { month: "Jan", value: 112800 },
  { month: "Feb", value: 98600 },
];

export const MONTHLY_MAX = Math.max(...MONTHLY_SPEND.map(m => m.value));

export const ALLOCATION = [
  { name: "SaaS", pct: 33, color: "var(--primary)" },
  { name: "Cloud", pct: 22, color: "var(--chart-violet)" },
  { name: "Travel", pct: 18, color: "var(--pending)" },
  { name: "Marketing", pct: 15, color: "var(--credit)" },
  { name: "Other", pct: 12, color: "var(--muted-foreground)" },
];

export const TOP_VENDORS = [
  { name: "Cloud Infrastructure Provider", amount: "$28,400", trend: "+4.2%", up: true },
  { name: "CRM Platform", amount: "$14,200", trend: "-1.8%", up: false },
  { name: "Productivity Suite", amount: "$8,600", trend: "+0.5%", up: true },
  { name: "Communication Platform", amount: "$4,800", trend: "0%", up: true },
  { name: "Design Tool", amount: "$3,200", trend: "+12%", up: true },
  { name: "Observability Platform", amount: "$2,900", trend: "+8.3%", up: true },
];

export const TEAM_SPEND = [
  { name: "Engineering", budget: 52000, spent: 41600, color: "var(--primary)" },
  { name: "Sales", budget: 28000, spent: 26800, color: "var(--chart-violet)" },
  { name: "Marketing", budget: 18000, spent: 19100, color: "var(--debit)" },
  { name: "Operations", budget: 15000, spent: 11200, color: "var(--credit)" },
];
