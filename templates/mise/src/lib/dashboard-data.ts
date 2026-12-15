/* DEMO_CONTENT
 * All dashboard data is fictional sample data for demonstration.
 * Replace with your real data sources before publishing.
 * See CUSTOMIZATION.md and DEMO_CONTENT.md for guidance.
 *
 * Single source of truth for every dashboard surface in the Mise kit:
 * floor plan, kitchen display, menu builder, inventory, staff schedule,
 * analytics, reviews. Each export is consumed by exactly one route.
 */

// ── Tables / Floor plan ─────────────────────────────────────────────

export type TableState = "available" | "reserved" | "seated" | "dirty";

export interface Table {
  id: string;
  /** Grid position 0–11 inside the floor plan (3 rows × 4 cols). */
  pos: number;
  /** Maximum guests the table can seat. */
  capacity: number;
  state: TableState;
  /** Current party size (null when not seated). */
  party: number | null;
  /** Display label shown on the table tile. */
  label: string;
  /** Time string used for "since seated" or "reserved at". */
  meta: string;
}

export const TABLES: Table[] = [
  { id: "t1",  pos: 0,  capacity: 2, state: "seated",    party: 2, label: "T1",  meta: "seated 0h 24m" },
  { id: "t2",  pos: 1,  capacity: 4, state: "available", party: null, label: "T2",  meta: "open" },
  { id: "t3",  pos: 2,  capacity: 4, state: "reserved",  party: 4, label: "T3",  meta: "8:00pm · Beaumont" },
  { id: "t4",  pos: 3,  capacity: 6, state: "seated",    party: 6, label: "T4",  meta: "seated 0h 51m" },
  { id: "t5",  pos: 4,  capacity: 2, state: "dirty",     party: null, label: "T5",  meta: "bussing" },
  { id: "t6",  pos: 5,  capacity: 2, state: "available", party: null, label: "T6",  meta: "open" },
  { id: "t7",  pos: 6,  capacity: 4, state: "seated",    party: 4, label: "T7",  meta: "seated 0h 12m" },
  { id: "t8",  pos: 7,  capacity: 4, state: "reserved",  party: 4, label: "T8",  meta: "9:15pm · Lambert" },
  { id: "t9",  pos: 8,  capacity: 6, state: "available", party: null, label: "T9",  meta: "open" },
  { id: "t10", pos: 9,  capacity: 2, state: "seated",    party: 2, label: "T10", meta: "seated 1h 08m" },
  { id: "t11", pos: 10, capacity: 4, state: "reserved",  party: 4, label: "T11", meta: "7:30pm · Reid" },
  { id: "t12", pos: 11, capacity: 8, state: "reserved",  party: 8, label: "T12", meta: "8:30pm · Forsberg" },
];

// ── Walk-in queue ────────────────────────────────────────────────────

export interface WalkIn {
  id: string;
  guest: string;
  party: number;
  /** Minutes the party has been waiting at the door. */
  waitMinutes: number;
  /** Optional dietary or seating note from the host stand. */
  note?: string;
}

export const WALK_IN_QUEUE: WalkIn[] = [
  { id: "w1", guest: "Anders M.",   party: 2, waitMinutes: 5,  note: "Bar seating fine" },
  { id: "w2", guest: "Yelena K.",   party: 4, waitMinutes: 12, note: "Window if possible" },
  { id: "w3", guest: "Marco F.",    party: 2, waitMinutes: 18, note: "Coeliac" },
];

// ── Reservations ─────────────────────────────────────────────────────

export interface Reservation {
  id: string;
  guest: string;
  party: number;
  time: string;
  tableId: string | null;
  source: "Direct" | "Google" | "OpenTable";
  status: "Confirmed" | "Seated" | "No-show" | "Cancelled";
  notes: string;
}

export const RESERVATIONS: Reservation[] = [
  { id: "r1",  guest: "Sofia Lambert",     party: 4, time: "7:30pm", tableId: "t11", source: "Direct",     status: "Confirmed", notes: "Anniversary · window seat preferred" },
  { id: "r2",  guest: "Marcus Reid",       party: 6, time: "8:15pm", tableId: "t8",  source: "Google",     status: "Confirmed", notes: "Birthday · cake at 9pm" },
  { id: "r3",  guest: "Linnea Forsberg",   party: 8, time: "8:30pm", tableId: "t12", source: "OpenTable",  status: "Confirmed", notes: "Group of 8 · split bill" },
  { id: "r4",  guest: "Yusuf Demir",       party: 2, time: "8:00pm", tableId: "t3",  source: "Direct",     status: "Confirmed", notes: "Coeliac · gluten-free menu" },
  { id: "r5",  guest: "Camila Restrepo",   party: 4, time: "9:00pm", tableId: null,  source: "Google",     status: "Confirmed", notes: "Walk-in waitlist" },
  { id: "r6",  guest: "Henrik Lund",       party: 2, time: "9:30pm", tableId: null,  source: "Direct",     status: "Confirmed", notes: "Bar seating preferred" },
  { id: "r7",  guest: "Astrid Halvorsen",  party: 4, time: "10:00pm", tableId: null, source: "OpenTable",  status: "Confirmed", notes: "Late seating" },
];

// ── Menu items ───────────────────────────────────────────────────────

export type Allergen = "gluten" | "dairy" | "nuts" | "shellfish" | "soy" | "eggs" | "sesame" | "sulphites";
export type Diet = "V" | "VG" | "GF" | "DF";
export type MenuCategory = "Starters" | "Mains" | "Desserts" | "Drinks";

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: string;
  description: string;
  modifiers: string[];
  allergens: Allergen[];
  diet: Diet[];
  is86d: boolean;
}

export const MENU_ITEMS: MenuItem[] = [
  { id: "mi1",  name: "Burrata · stone fruit",            category: "Starters", price: "£12", description: "Stracciatella, peach, basil, aged balsamic.",          modifiers: ["No basil", "Extra fruit"],         allergens: ["dairy"],                       diet: ["V", "GF"],   is86d: false },
  { id: "mi2",  name: "Cured trout · dill",               category: "Starters", price: "£14", description: "House-cured loch trout, crème fraîche, cucumber.",     modifiers: ["No crème fraîche"],                allergens: [],                              diet: ["GF", "DF"],  is86d: false },
  { id: "mi3",  name: "Heritage tomato salad",             category: "Starters", price: "£11", description: "Three tomatoes, smoked salt, olive oil, sourdough.",   modifiers: ["No bread (GF)"],                   allergens: ["gluten"],                      diet: ["V"],         is86d: true  },
  { id: "mi4",  name: "Hereford ribeye · chimichurri",    category: "Mains",    price: "£32", description: "300g 35-day aged ribeye, herb chimichurri, fries.",   modifiers: ["Rare", "Med-rare", "Med", "Well"],  allergens: [],                              diet: ["GF"],        is86d: false },
  { id: "mi5",  name: "Hand-cut tagliatelle · brown butter", category: "Mains", price: "£18", description: "Fresh egg tagliatelle, brown butter, sage, parmesan.", modifiers: ["No parmesan", "Vegan butter"],     allergens: ["gluten", "dairy", "eggs"],     diet: ["V"],         is86d: false },
  { id: "mi6",  name: "Pan-roasted seabass · samphire",   category: "Mains",    price: "£26", description: "Cornish seabass, samphire, fennel, lemon oil.",       modifiers: ["No samphire"],                     allergens: [],                              diet: ["GF", "DF"],  is86d: false },
  { id: "mi7",  name: "Wild mushroom risotto",             category: "Mains",    price: "£21", description: "Carnaroli, mixed forest mushrooms, parmesan crisp.",  modifiers: ["No parmesan", "Vegan"],            allergens: ["dairy"],                       diet: ["V", "GF"],   is86d: false },
  { id: "mi8",  name: "Olive oil cake · whipped ricotta", category: "Desserts", price: "£9",  description: "Citrus olive oil sponge, ricotta, candied lemon.",   modifiers: ["No ricotta (DF)"],                 allergens: ["gluten", "dairy", "eggs"],     diet: ["V"],         is86d: false },
  { id: "mi9",  name: "Chocolate fondant",                 category: "Desserts", price: "£10", description: "70% dark chocolate, vanilla ice cream.",              modifiers: [],                                  allergens: ["gluten", "dairy", "eggs"],     diet: ["V"],         is86d: false },
  { id: "mi10", name: "Aperol spritz",                     category: "Drinks",   price: "£11", description: "Aperol, prosecco, soda, orange.",                     modifiers: ["Heavy on Aperol", "Light pour"],   allergens: ["sulphites"],                   diet: ["V", "VG"],   is86d: false },
  { id: "mi11", name: "Negroni",                            category: "Drinks",   price: "£12", description: "Campari, gin, sweet vermouth, orange peel.",          modifiers: ["Mezcal", "White"],                 allergens: ["sulphites"],                   diet: ["V", "VG"],   is86d: false },
  { id: "mi12", name: "House red · Tempranillo",           category: "Drinks",   price: "£8",  description: "175ml glass · Rioja Crianza · 13.5%.",               modifiers: [],                                  allergens: ["sulphites"],                   diet: ["V", "VG"],   is86d: false },
];

// ── Orders / Kitchen display ─────────────────────────────────────────

export type OrderStatus = "new" | "in_progress" | "ready" | "served";
export type Station = "Grill" | "Larder" | "Pastry" | "Drinks";

export interface Order {
  id: string;
  table: string;
  itemCount: number;
  /** Minutes elapsed since the ticket fired. */
  elapsedMinutes: number;
  status: OrderStatus;
  stations: Station[];
  /** Display value for ticket footer (eg. "$184.60"). */
  ticketValue: string;
}

export const ORDERS: Order[] = [
  { id: "#4221", table: "T8",  itemCount: 3, elapsedMinutes: 1,  status: "new",         stations: ["Grill", "Larder"],   ticketValue: "£68.00"  },
  { id: "#4220", table: "T11", itemCount: 4, elapsedMinutes: 3,  status: "new",         stations: ["Larder", "Drinks"],  ticketValue: "£86.00"  },
  { id: "#4218", table: "T7",  itemCount: 4, elapsedMinutes: 8,  status: "in_progress", stations: ["Grill", "Larder"],   ticketValue: "£184.60" },
  { id: "#4219", table: "T2",  itemCount: 2, elapsedMinutes: 5,  status: "in_progress", stations: ["Grill"],             ticketValue: "£44.00"  },
  { id: "#4217", table: "T10", itemCount: 3, elapsedMinutes: 11, status: "in_progress", stations: ["Grill", "Pastry"],   ticketValue: "£72.00"  },
  { id: "#4216", table: "T4",  itemCount: 6, elapsedMinutes: 14, status: "ready",       stations: ["Grill", "Larder", "Pastry"], ticketValue: "£218.00" },
  { id: "#4215", table: "T1",  itemCount: 2, elapsedMinutes: 18, status: "ready",       stations: ["Larder"],            ticketValue: "£32.00"  },
  { id: "#4214", table: "T3",  itemCount: 2, elapsedMinutes: 22, status: "served",      stations: ["Drinks"],            ticketValue: "£24.00"  },
];

// ── Inventory ────────────────────────────────────────────────────────

export interface InventoryItem {
  id: string;
  name: string;
  category: "Produce" | "Protein" | "Dry Goods" | "Drinks" | "Dairy";
  quantity: number;
  unit: string;
  parLevel: number;
  supplier: string;
}

export const INVENTORY: InventoryItem[] = [
  { id: "inv1",  name: "Hereford ribeye (35-day)", category: "Protein", quantity: 4,    unit: "kg",     parLevel: 8,   supplier: "Aubrey & Pegler" },
  { id: "inv2",  name: "Cornish seabass",          category: "Protein", quantity: 2,    unit: "whole",  parLevel: 6,   supplier: "Direct Seafoods" },
  { id: "inv3",  name: "Heritage tomatoes",        category: "Produce", quantity: 3.2,  unit: "kg",     parLevel: 4,   supplier: "Natoora" },
  { id: "inv4",  name: "Stracciatella",            category: "Dairy",   quantity: 1.1,  unit: "kg",     parLevel: 2,   supplier: "La Latteria" },
  { id: "inv5",  name: "Free-range eggs",          category: "Produce", quantity: 84,   unit: "units",  parLevel: 60,  supplier: "Clarence Court" },
  { id: "inv6",  name: "Carnaroli rice",           category: "Dry Goods", quantity: 6,  unit: "kg",     parLevel: 5,   supplier: "Sous Chef" },
  { id: "inv7",  name: "Aperol",                   category: "Drinks",  quantity: 2,    unit: "bottle", parLevel: 4,   supplier: "Speciality Drinks" },
  { id: "inv8",  name: "Tempranillo Rioja",        category: "Drinks",  quantity: 18,   unit: "bottle", parLevel: 12,  supplier: "Berry Bros & Rudd" },
  { id: "inv9",  name: "Wild mushrooms",           category: "Produce", quantity: 0.4,  unit: "kg",     parLevel: 1,   supplier: "Forager" },
  { id: "inv10", name: "Sourdough loaves",         category: "Dry Goods", quantity: 3,  unit: "loaves", parLevel: 6,   supplier: "Pophams Bakery" },
];

export interface WasteEntry {
  id: string;
  date: string;
  item: string;
  quantity: string;
  reason: "Spoilage" | "Spillage" | "Mis-prep" | "Customer return" | "Over-order";
  cost: string;
}

export const WASTE_LOG: WasteEntry[] = [
  { id: "w1", date: "Apr 28", item: "Heritage tomatoes",    quantity: "0.6 kg",    reason: "Spoilage",       cost: "£4.20"  },
  { id: "w2", date: "Apr 27", item: "Stracciatella",        quantity: "0.3 kg",    reason: "Mis-prep",       cost: "£11.40" },
  { id: "w3", date: "Apr 27", item: "Olive oil cake",       quantity: "2 portions", reason: "Customer return", cost: "£9.00"  },
  { id: "w4", date: "Apr 26", item: "Wild mushrooms",       quantity: "0.2 kg",    reason: "Spoilage",       cost: "£8.40"  },
  { id: "w5", date: "Apr 25", item: "Aperol spritz",        quantity: "1 unit",    reason: "Spillage",       cost: "£11.00" },
  { id: "w6", date: "Apr 24", item: "Sourdough",            quantity: "1 loaf",    reason: "Over-order",     cost: "£3.50"  },
];

// ── Staff & Shifts ───────────────────────────────────────────────────

export type Role = "FOH" | "BOH" | "Mgmt";
export const ROLE_HUE: Record<Role, "info" | "warning" | "success"> = {
  FOH: "info",
  BOH: "warning",
  Mgmt: "success",
};

export interface Shift {
  id: string;
  staffName: string;
  role: Role;
  /** Day of week, 0 = Mon. */
  day: number;
  start: string;
  end: string;
  /** Whether this shift has a pending swap request from another staffer. */
  swapRequested: boolean;
}

export const STAFF_ROSTER = [
  { name: "Sofia Lambert",     role: "Mgmt" as Role, rate: "£28/hr" },
  { name: "Marcus Reid",       role: "BOH"  as Role, rate: "£18/hr" },
  { name: "Yusuf Demir",       role: "BOH"  as Role, rate: "£16/hr" },
  { name: "Camila Restrepo",   role: "FOH"  as Role, rate: "£14/hr" },
  { name: "Linnea Forsberg",   role: "FOH"  as Role, rate: "£14/hr" },
  { name: "Henrik Lund",       role: "FOH"  as Role, rate: "£15/hr" },
];

export const SHIFTS: Shift[] = [
  { id: "s1", staffName: "Sofia Lambert",   role: "Mgmt", day: 1, start: "11:00", end: "23:00", swapRequested: false },
  { id: "s2", staffName: "Marcus Reid",     role: "BOH",  day: 1, start: "10:00", end: "23:00", swapRequested: false },
  { id: "s3", staffName: "Yusuf Demir",     role: "BOH",  day: 1, start: "16:00", end: "23:00", swapRequested: true  },
  { id: "s4", staffName: "Camila Restrepo", role: "FOH",  day: 1, start: "16:00", end: "23:30", swapRequested: false },
  { id: "s5", staffName: "Linnea Forsberg", role: "FOH",  day: 2, start: "16:00", end: "23:30", swapRequested: false },
  { id: "s6", staffName: "Henrik Lund",     role: "FOH",  day: 2, start: "16:00", end: "23:30", swapRequested: false },
  { id: "s7", staffName: "Sofia Lambert",   role: "Mgmt", day: 2, start: "11:00", end: "23:00", swapRequested: false },
  { id: "s8", staffName: "Marcus Reid",     role: "BOH",  day: 3, start: "10:00", end: "23:00", swapRequested: false },
  { id: "s9", staffName: "Camila Restrepo", role: "FOH",  day: 3, start: "16:00", end: "23:30", swapRequested: false },
  { id: "s10", staffName: "Linnea Forsberg", role: "FOH", day: 4, start: "16:00", end: "23:30", swapRequested: false },
  { id: "s11", staffName: "Henrik Lund",    role: "FOH",  day: 5, start: "16:00", end: "23:30", swapRequested: false },
  { id: "s12", staffName: "Sofia Lambert",  role: "Mgmt", day: 5, start: "11:00", end: "23:00", swapRequested: false },
];

export const DAYS_OF_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

// ── Reviews ──────────────────────────────────────────────────────────

export type ReviewSource = "Google" | "TripAdvisor" | "Yelp";
export type Sentiment = "positive" | "neutral" | "negative";

export interface Review {
  id: string;
  source: ReviewSource;
  reviewer: string;
  rating: number;
  comment: string;
  date: string;
  sentiment: Sentiment;
  responded: boolean;
}

export const REVIEWS: Review[] = [
  { id: "rv1", source: "Google",     reviewer: "Eleanor V.",   rating: 5, comment: "Best dinner we've had in Soho all year. The seabass was extraordinary, and the staff somehow made an anniversary feel special without being intrusive.",                                                date: "2 days ago",  sentiment: "positive", responded: false },
  { id: "rv2", source: "TripAdvisor", reviewer: "James O.",    rating: 4, comment: "Great food and wine. Front-of-house was a touch overwhelmed at peak, but they handled it with warmth. Will return.",                                                                                  date: "3 days ago",  sentiment: "positive", responded: true  },
  { id: "rv3", source: "Yelp",        reviewer: "Hana T.",     rating: 5, comment: "The ribeye is the standout. Cooked exactly to spec, plated beautifully, and the chimichurri is a genuine talking point.",                                                                              date: "5 days ago",  sentiment: "positive", responded: true  },
  { id: "rv4", source: "Google",      reviewer: "Nikolaj S.",  rating: 3, comment: "Food was excellent but the table was slightly rushed. We felt the next sitting pressure within 90 minutes. Otherwise really good.",                                                                    date: "6 days ago",  sentiment: "neutral",  responded: false },
  { id: "rv5", source: "TripAdvisor", reviewer: "Aurélie L.",  rating: 5, comment: "Perfect spot for a date night. Lighting, music, and pacing were all spot-on. The wild mushroom risotto was a highlight.",                                                                              date: "1 week ago",  sentiment: "positive", responded: true  },
  { id: "rv6", source: "Yelp",        reviewer: "Patrick O.",  rating: 2, comment: "Server forgot the gluten allergy after we mentioned it. The kitchen caught it but it was a stressful moment. Food was fine after that.",                                                              date: "1 week ago",  sentiment: "negative", responded: false },
  { id: "rv7", source: "Google",      reviewer: "Imani N.",    rating: 5, comment: "Have been three times now. Consistency is what keeps us coming back. The wine list is curated thoughtfully, not just the same names everywhere.",                                                       date: "2 weeks ago", sentiment: "positive", responded: true  },
];

// ── Top-line KPIs ────────────────────────────────────────────────────

export interface KpiCard {
  label: string;
  value: string;
  delta: string;
  trend: "up" | "down" | "flat";
  helper: string;
}

export const KPIS_TODAY: KpiCard[] = [
  { label: "Covers tonight",         value: "47",        delta: "+8",      trend: "up",   helper: "vs same day last week" },
  { label: "Reservations booked",    value: "12",        delta: "+3",      trend: "up",   helper: "+ 3 walk-ins so far" },
  { label: "Revenue today",          value: "£3,420",    delta: "+12%",    trend: "up",   helper: "vs yesterday" },
  { label: "Avg table turn",         value: "1h 32m",    delta: "−4m",     trend: "down", helper: "lower is better · target 1h 30m" },
];

// ── 7-day cover trend ────────────────────────────────────────────────

export const COVERS_7_DAY = [
  { day: "Mon", covers: 38 },
  { day: "Tue", covers: 41 },
  { day: "Wed", covers: 52 },
  { day: "Thu", covers: 58 },
  { day: "Fri", covers: 71 },
  { day: "Sat", covers: 82 },
  { day: "Sun", covers: 47 },
];

// ── Revenue heatmap (24 hours × 7 days) ─────────────────────────────
// Values are arbitrary 0–10 intensity scale used by the heatmap component.

export const REVENUE_HEATMAP: number[][] = [
  /* Mon */ [0,0,0,0,0,0,0,0,1,1,1,2,4,5,4,2,2,3,5,7,6,4,2,1],
  /* Tue */ [0,0,0,0,0,0,0,0,1,1,2,3,5,6,4,2,2,3,5,8,7,5,3,1],
  /* Wed */ [0,0,0,0,0,0,0,0,1,2,2,3,5,6,5,3,2,4,6,8,7,5,3,1],
  /* Thu */ [0,0,0,0,0,0,0,0,2,2,3,4,6,7,5,3,3,4,7,9,8,6,3,1],
  /* Fri */ [0,0,0,0,0,0,0,0,2,3,3,4,7,8,6,4,4,5,8,10,9,7,5,2],
  /* Sat */ [0,0,0,0,0,0,0,0,3,4,4,5,7,8,7,5,5,6,9,10,10,8,6,3],
  /* Sun */ [0,0,0,0,0,0,0,0,2,3,4,5,8,9,7,4,3,3,5,7,5,3,1,0],
];
