/* DEMO_CONTENT
 * Mock dataset for the Locale dashboard. All properties, guests,
 * reservations, channels, rooms, and messages below are fictional.
 *
 * Names of properties, hosts, and guests are invented. Cities are real
 * but the listings at those addresses are not. Replace with your own
 * data from your reservation system, channel manager, or PMS before
 * shipping to production. See CUSTOMIZATION.md and DEMO_CONTENT.md.
 *
 * Date anchor: today is treated as 2026-05-07 across the dataset so
 * "today's check-ins" / "tonight's occupancy" / "MTD revenue" all line
 * up with the visible reservation rows.
 */

// ── Types ────────────────────────────────────────────────────────

export type PropertyType = "Apartment" | "Villa" | "Hotel" | "Hostel";
export type PropertyStatus = "Active" | "Paused" | "Maintenance";
export type ChannelId = "airbnb" | "booking" | "vrbo" | "expedia" | "direct";
export type ReservationStatus = "Confirmed" | "CheckedIn" | "CheckedOut" | "Cancelled";
export type RoomStatus = "Clean" | "Dirty" | "InProgress" | "DoNotDisturb";
export type ChannelSyncStatus = "Healthy" | "Degraded" | "Failing";

export interface Property {
  id: string;
  name: string;
  city: string;
  country: string;
  countryCode: string;       // ISO 3166-1 alpha-2 (drives flag emoji)
  type: PropertyType;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  occupancyPct: number;      // rolling-30-day occupancy, 0–100
  nightlyRate: number;       // current rate, in `currency`
  currency: string;          // ISO 4217
  status: PropertyStatus;
  photoUrl: string;          // ships as placeholder path; developer drops in real photos
  amenities: string[];
}

export interface Channel {
  id: ChannelId;
  name: string;
  syncStatus: ChannelSyncStatus;
  bookingsThisMonth: number;
  revenueThisMonth: number;
  commissionPct: number;
  /** Rate parity warning — true when one or more linked listings have a
   *  rate that diverges from the centre by more than the parity threshold. */
  parityWarning: boolean;
  /** Most recent sync timestamp (ISO datetime). */
  lastSyncAt: string;
}

export interface Guest {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  initials: string;
  countryCode: string;       // ISO 3166-1 alpha-2
  countryName: string;
  totalStays: number;
  avgRatingGiven: number;    // 1–5, one decimal
  lastStayPropertyId?: string;
  lastStayDate?: string;     // YYYY-MM-DD
  threadId?: string;
}

export interface Reservation {
  id: string;
  propertyId: string;
  guestId: string;
  checkIn: string;           // YYYY-MM-DD
  checkOut: string;
  channel: ChannelId;
  totalAmount: number;
  currency: string;
  status: ReservationStatus;
  guests: number;
}

export interface Room {
  id: string;
  propertyId: string;
  unitName: string;
  status: RoomStatus;
  assignee?: string;
  lastUpdatedAt: string;     // ISO datetime
}

export interface Message {
  id: string;
  threadId: string;
  propertyId: string;
  guestId: string;
  channel: ChannelId;
  snippet: string;
  fullText: string;
  timestamp: string;         // ISO datetime
  isRead: boolean;
  fromGuest: boolean;
}

export interface OverviewKPIs {
  occupancyTonight: number;
  revenueMTD: number;
  revenuePriorMonthSamePeriod: number;
  checkInsToday: number;
  checkOutsToday: number;
  unansweredMessages: number;
  currency: string;
}

export interface OccupancyTrendPoint {
  date: string;
  occupancyPct: number;
}

export interface AnalyticsKPIs {
  revPAR: number;
  revPARPriorPeriod: number;
  ADR: number;
  ADRPriorPeriod: number;
  occupancyPct: number;
  occupancyPriorPct: number;
  currency: string;
}

export interface BookingSourceSlice {
  channel: ChannelId;
  pct: number;
  amount: number;
}

export interface TopProperty {
  propertyId: string;
  rank: number;
  revenue: number;
  occupancyPct: number;
}

export interface LeadTimeBucket {
  label: string;
  bookings: number;
}

// ── Date anchor ──────────────────────────────────────────────────

/** Demo "today" — kept as a constant rather than `new Date()` so the
 *  KPI block is deterministic across builds and test runs. */
export const DEMO_TODAY = "2026-05-07";

/** Demo "now", used for "12m ago" labels. Swap for a live clock, read in an
 *  effect, once the dashboard shows real data. */
export const DEMO_NOW = "2026-05-07T12:00:00Z";

// ── Properties (12) ──────────────────────────────────────────────

export const PROPERTIES: Property[] = [
  { id: "p-tangerine-loft", name: "The Tangerine Loft", city: "Lisbon", country: "Portugal", countryCode: "PT", type: "Apartment", bedrooms: 1, bathrooms: 1, maxGuests: 2, occupancyPct: 87, nightlyRate: 145, currency: "EUR", status: "Active", photoUrl: "/properties/tangerine-loft.jpg", amenities: ["Wifi", "Workspace", "City view"] },
  { id: "p-casa-marisol", name: "Casa Marisol", city: "Cascais", country: "Portugal", countryCode: "PT", type: "Villa", bedrooms: 4, bathrooms: 3, maxGuests: 8, occupancyPct: 76, nightlyRate: 420, currency: "EUR", status: "Active", photoUrl: "/properties/casa-marisol.jpg", amenities: ["Pool", "Sea view", "Wifi", "Parking"] },
  { id: "p-quay-house", name: "The Quay House", city: "Galway", country: "Ireland", countryCode: "IE", type: "Apartment", bedrooms: 2, bathrooms: 1, maxGuests: 4, occupancyPct: 64, nightlyRate: 165, currency: "EUR", status: "Active", photoUrl: "/properties/quay-house.jpg", amenities: ["Wifi", "Harbour view", "Pet-friendly"] },
  { id: "p-hostel-aurora", name: "Hostel Aurora", city: "Reykjavik", country: "Iceland", countryCode: "IS", type: "Hostel", bedrooms: 4, bathrooms: 4, maxGuests: 24, occupancyPct: 71, nightlyRate: 38, currency: "EUR", status: "Active", photoUrl: "/properties/hostel-aurora.jpg", amenities: ["Wifi", "Shared kitchen", "Bike rental"] },
  { id: "p-tres-palmas", name: "Villa Tres Palmas", city: "Tulum", country: "Mexico", countryCode: "MX", type: "Villa", bedrooms: 5, bathrooms: 4, maxGuests: 10, occupancyPct: 81, nightlyRate: 540, currency: "USD", status: "Active", photoUrl: "/properties/tres-palmas.jpg", amenities: ["Pool", "Beach access", "Wifi", "Concierge"] },
  { id: "p-saffron-apartments", name: "The Saffron Apartments", city: "Marrakech", country: "Morocco", countryCode: "MA", type: "Hotel", bedrooms: 5, bathrooms: 5, maxGuests: 18, occupancyPct: 69, nightlyRate: 110, currency: "EUR", status: "Active", photoUrl: "/properties/saffron-apartments.jpg", amenities: ["Rooftop", "Wifi", "Breakfast", "Hammam"] },
  { id: "p-bali-sunset", name: "Bali Sunset Bungalows", city: "Canggu", country: "Indonesia", countryCode: "ID", type: "Villa", bedrooms: 3, bathrooms: 2, maxGuests: 6, occupancyPct: 84, nightlyRate: 195, currency: "USD", status: "Active", photoUrl: "/properties/bali-sunset.jpg", amenities: ["Pool", "Garden", "Wifi", "Surfboards"] },
  { id: "p-ember-loft", name: "Ember Loft", city: "Brooklyn", country: "United States", countryCode: "US", type: "Apartment", bedrooms: 1, bathrooms: 1, maxGuests: 2, occupancyPct: 78, nightlyRate: 240, currency: "USD", status: "Active", photoUrl: "/properties/ember-loft.jpg", amenities: ["Wifi", "Workspace", "Subway nearby"] },
  { id: "p-mistral-house", name: "Mistral House", city: "Aix-en-Provence", country: "France", countryCode: "FR", type: "Villa", bedrooms: 3, bathrooms: 2, maxGuests: 6, occupancyPct: 73, nightlyRate: 285, currency: "EUR", status: "Active", photoUrl: "/properties/mistral-house.jpg", amenities: ["Garden", "Pool", "Wifi", "BBQ"] },
  { id: "p-olive-quarter", name: "The Olive Quarter", city: "Athens", country: "Greece", countryCode: "GR", type: "Apartment", bedrooms: 2, bathrooms: 1, maxGuests: 4, occupancyPct: 79, nightlyRate: 130, currency: "EUR", status: "Active", photoUrl: "/properties/olive-quarter.jpg", amenities: ["Wifi", "Acropolis view", "AC"] },
  { id: "p-skye-bothy", name: "Skye Bothy", city: "Isle of Skye", country: "United Kingdom", countryCode: "GB", type: "Apartment", bedrooms: 2, bathrooms: 1, maxGuests: 4, occupancyPct: 58, nightlyRate: 175, currency: "GBP", status: "Maintenance", photoUrl: "/properties/skye-bothy.jpg", amenities: ["Loch view", "Fireplace", "Wifi"] },
  { id: "p-costa-loft", name: "Costa Loft", city: "Barcelona", country: "Spain", countryCode: "ES", type: "Apartment", bedrooms: 1, bathrooms: 1, maxGuests: 2, occupancyPct: 0, nightlyRate: 160, currency: "EUR", status: "Paused", photoUrl: "/properties/costa-loft.jpg", amenities: ["Wifi", "Balcony", "AC"] },
];

// ── Channels (5) ─────────────────────────────────────────────────

export const CHANNELS: Channel[] = [
  { id: "airbnb", name: "Airbnb", syncStatus: "Healthy", bookingsThisMonth: 18, revenueThisMonth: 24600, commissionPct: 14, parityWarning: false, lastSyncAt: "2026-05-07T08:42:00Z" },
  { id: "booking", name: "Booking.com", syncStatus: "Healthy", bookingsThisMonth: 22, revenueThisMonth: 31200, commissionPct: 15, parityWarning: true, lastSyncAt: "2026-05-07T08:39:00Z" },
  { id: "vrbo", name: "VRBO", syncStatus: "Degraded", bookingsThisMonth: 8, revenueThisMonth: 14800, commissionPct: 10, parityWarning: false, lastSyncAt: "2026-05-07T06:11:00Z" },
  { id: "expedia", name: "Expedia", syncStatus: "Healthy", bookingsThisMonth: 5, revenueThisMonth: 6900, commissionPct: 16, parityWarning: false, lastSyncAt: "2026-05-07T08:40:00Z" },
  { id: "direct", name: "Direct", syncStatus: "Healthy", bookingsThisMonth: 12, revenueThisMonth: 19400, commissionPct: 0, parityWarning: false, lastSyncAt: "2026-05-07T08:41:00Z" },
];

// ── Guests (30) ──────────────────────────────────────────────────

export const GUESTS: Guest[] = [
  { id: "g-001", firstName: "Anna", lastName: "Lindqvist", email: "anna.lindqvist@example.invalid", initials: "AL", countryCode: "SE", countryName: "Sweden", totalStays: 4, avgRatingGiven: 4.8, lastStayPropertyId: "p-tangerine-loft", lastStayDate: "2026-04-22", threadId: "t-001" },
  { id: "g-002", firstName: "Hiroshi", lastName: "Tanaka", email: "h.tanaka@example.invalid", initials: "HT", countryCode: "JP", countryName: "Japan", totalStays: 7, avgRatingGiven: 4.9, lastStayPropertyId: "p-casa-marisol", lastStayDate: "2026-04-30", threadId: "t-002" },
  { id: "g-003", firstName: "Priya", lastName: "Patel", email: "priya.patel@example.invalid", initials: "PP", countryCode: "IN", countryName: "India", totalStays: 2, avgRatingGiven: 4.5, lastStayPropertyId: "p-saffron-apartments", lastStayDate: "2026-03-18", threadId: "t-003" },
  { id: "g-004", firstName: "Marcus", lastName: "O'Brien", email: "m.obrien@example.invalid", initials: "MO", countryCode: "IE", countryName: "Ireland", totalStays: 1, avgRatingGiven: 4.7, lastStayPropertyId: "p-quay-house", lastStayDate: "2026-04-14" },
  { id: "g-005", firstName: "Sofia", lastName: "García-López", email: "sofia.gl@example.invalid", initials: "SG", countryCode: "ES", countryName: "Spain", totalStays: 9, avgRatingGiven: 4.6, lastStayPropertyId: "p-olive-quarter", lastStayDate: "2026-04-28", threadId: "t-004" },
  { id: "g-006", firstName: "Lucas", lastName: "Müller", email: "lucas.mueller@example.invalid", initials: "LM", countryCode: "DE", countryName: "Germany", totalStays: 3, avgRatingGiven: 4.4, lastStayPropertyId: "p-mistral-house", lastStayDate: "2026-03-30" },
  { id: "g-007", firstName: "Chinedu", lastName: "Okeke", email: "c.okeke@example.invalid", initials: "CO", countryCode: "NG", countryName: "Nigeria", totalStays: 2, avgRatingGiven: 4.8, lastStayPropertyId: "p-bali-sunset", lastStayDate: "2026-02-12" },
  { id: "g-008", firstName: "Yuki", lastName: "Sato", email: "yuki.sato@example.invalid", initials: "YS", countryCode: "JP", countryName: "Japan", totalStays: 5, avgRatingGiven: 4.9, lastStayPropertyId: "p-tangerine-loft", lastStayDate: "2026-05-05", threadId: "t-005" },
  { id: "g-009", firstName: "Olivier", lastName: "Dubois", email: "o.dubois@example.invalid", initials: "OD", countryCode: "FR", countryName: "France", totalStays: 6, avgRatingGiven: 4.7, lastStayPropertyId: "p-mistral-house", lastStayDate: "2026-04-18", threadId: "t-006" },
  { id: "g-010", firstName: "Isabella", lastName: "Rossi", email: "i.rossi@example.invalid", initials: "IR", countryCode: "IT", countryName: "Italy", totalStays: 8, avgRatingGiven: 4.5, lastStayPropertyId: "p-tres-palmas", lastStayDate: "2026-03-22" },
  { id: "g-011", firstName: "James", lastName: "Whitfield", email: "j.whitfield@example.invalid", initials: "JW", countryCode: "GB", countryName: "United Kingdom", totalStays: 3, avgRatingGiven: 4.6, lastStayPropertyId: "p-skye-bothy", lastStayDate: "2026-01-30" },
  { id: "g-012", firstName: "Carmen", lastName: "Moreno", email: "carmen.moreno@example.invalid", initials: "CM", countryCode: "MX", countryName: "Mexico", totalStays: 4, avgRatingGiven: 4.8, lastStayPropertyId: "p-tres-palmas", lastStayDate: "2026-04-09", threadId: "t-007" },
  { id: "g-013", firstName: "Henrik", lastName: "Kjær", email: "h.kjaer@example.invalid", initials: "HK", countryCode: "DK", countryName: "Denmark", totalStays: 2, avgRatingGiven: 4.4, lastStayPropertyId: "p-hostel-aurora", lastStayDate: "2026-02-28" },
  { id: "g-014", firstName: "Aisha", lastName: "Rahman", email: "a.rahman@example.invalid", initials: "AR", countryCode: "BD", countryName: "Bangladesh", totalStays: 1, avgRatingGiven: 4.9, lastStayPropertyId: "p-saffron-apartments", lastStayDate: "2026-04-04" },
  { id: "g-015", firstName: "Tomas", lastName: "Novák", email: "t.novak@example.invalid", initials: "TN", countryCode: "CZ", countryName: "Czechia", totalStays: 5, avgRatingGiven: 4.7, lastStayPropertyId: "p-ember-loft", lastStayDate: "2026-03-10" },
  { id: "g-016", firstName: "Mei", lastName: "Lin", email: "mei.lin@example.invalid", initials: "ML", countryCode: "CN", countryName: "China", totalStays: 3, avgRatingGiven: 4.6, lastStayPropertyId: "p-bali-sunset", lastStayDate: "2026-04-25", threadId: "t-008" },
  { id: "g-017", firstName: "Aoife", lastName: "Murphy", email: "a.murphy@example.invalid", initials: "AM", countryCode: "IE", countryName: "Ireland", totalStays: 12, avgRatingGiven: 4.9, lastStayPropertyId: "p-quay-house", lastStayDate: "2026-05-01", threadId: "t-009" },
  { id: "g-018", firstName: "Mateus", lastName: "Silva", email: "m.silva@example.invalid", initials: "MS", countryCode: "BR", countryName: "Brazil", totalStays: 2, avgRatingGiven: 4.5, lastStayPropertyId: "p-casa-marisol", lastStayDate: "2026-02-18" },
  { id: "g-019", firstName: "Catalina", lastName: "Vega", email: "c.vega@example.invalid", initials: "CV", countryCode: "CL", countryName: "Chile", totalStays: 1, avgRatingGiven: 4.8 },
  { id: "g-020", firstName: "Liam", lastName: "Anderson", email: "l.anderson@example.invalid", initials: "LA", countryCode: "AU", countryName: "Australia", totalStays: 3, avgRatingGiven: 4.7, lastStayPropertyId: "p-bali-sunset", lastStayDate: "2026-03-15" },
  { id: "g-021", firstName: "Naomi", lastName: "Nakajima", email: "n.nakajima@example.invalid", initials: "NN", countryCode: "JP", countryName: "Japan", totalStays: 6, avgRatingGiven: 4.9, lastStayPropertyId: "p-tangerine-loft", lastStayDate: "2026-04-08" },
  { id: "g-022", firstName: "Felix", lastName: "Holm", email: "f.holm@example.invalid", initials: "FH", countryCode: "NO", countryName: "Norway", totalStays: 2, avgRatingGiven: 4.6, lastStayPropertyId: "p-hostel-aurora", lastStayDate: "2026-04-19" },
  { id: "g-023", firstName: "Sara", lastName: "Ahmadi", email: "s.ahmadi@example.invalid", initials: "SA", countryCode: "IR", countryName: "Iran", totalStays: 1, avgRatingGiven: 4.8, lastStayPropertyId: "p-saffron-apartments", lastStayDate: "2026-03-26" },
  { id: "g-024", firstName: "Ethan", lastName: "Cooper", email: "e.cooper@example.invalid", initials: "EC", countryCode: "US", countryName: "United States", totalStays: 4, avgRatingGiven: 4.5, lastStayPropertyId: "p-ember-loft", lastStayDate: "2026-04-22" },
  { id: "g-025", firstName: "Ngozi", lastName: "Eze", email: "n.eze@example.invalid", initials: "NE", countryCode: "NG", countryName: "Nigeria", totalStays: 3, avgRatingGiven: 4.7, lastStayPropertyId: "p-tres-palmas", lastStayDate: "2026-02-04" },
  { id: "g-026", firstName: "Pieter", lastName: "de Vries", email: "p.devries@example.invalid", initials: "PV", countryCode: "NL", countryName: "Netherlands", totalStays: 5, avgRatingGiven: 4.6, lastStayPropertyId: "p-mistral-house", lastStayDate: "2026-03-01" },
  { id: "g-027", firstName: "Maya", lastName: "Stein", email: "maya.stein@example.invalid", initials: "MS", countryCode: "IL", countryName: "Israel", totalStays: 2, avgRatingGiven: 4.4, lastStayPropertyId: "p-olive-quarter", lastStayDate: "2026-04-11" },
  { id: "g-028", firstName: "Diego", lastName: "Romero", email: "d.romero@example.invalid", initials: "DR", countryCode: "AR", countryName: "Argentina", totalStays: 1, avgRatingGiven: 4.9 },
  { id: "g-029", firstName: "Nina", lastName: "Volkov", email: "n.volkov@example.invalid", initials: "NV", countryCode: "EE", countryName: "Estonia", totalStays: 3, avgRatingGiven: 4.8, lastStayPropertyId: "p-quay-house", lastStayDate: "2026-03-12" },
  { id: "g-030", firstName: "Joonas", lastName: "Korhonen", email: "j.korhonen@example.invalid", initials: "JK", countryCode: "FI", countryName: "Finland", totalStays: 2, avgRatingGiven: 4.6, lastStayPropertyId: "p-hostel-aurora", lastStayDate: "2026-01-22" },
];

// ── Reservations (40) ────────────────────────────────────────────
// Mix: ~16 past stays, ~6 in-house on 2026-05-07, ~3 check-ins today,
// ~2 check-outs today, ~13 future bookings through August 2026.

export const RESERVATIONS: Reservation[] = [
  // Past — checked out before 2026-05-07
  { id: "r-001", propertyId: "p-tangerine-loft", guestId: "g-001", checkIn: "2026-04-18", checkOut: "2026-04-22", channel: "airbnb", totalAmount: 580, currency: "EUR", status: "CheckedOut", guests: 2 },
  { id: "r-002", propertyId: "p-casa-marisol", guestId: "g-002", checkIn: "2026-04-23", checkOut: "2026-04-30", channel: "booking", totalAmount: 2940, currency: "EUR", status: "CheckedOut", guests: 6 },
  { id: "r-003", propertyId: "p-saffron-apartments", guestId: "g-003", checkIn: "2026-03-14", checkOut: "2026-03-18", channel: "booking", totalAmount: 440, currency: "EUR", status: "CheckedOut", guests: 2 },
  { id: "r-004", propertyId: "p-quay-house", guestId: "g-004", checkIn: "2026-04-10", checkOut: "2026-04-14", channel: "direct", totalAmount: 660, currency: "EUR", status: "CheckedOut", guests: 3 },
  { id: "r-005", propertyId: "p-olive-quarter", guestId: "g-005", checkIn: "2026-04-24", checkOut: "2026-04-28", channel: "airbnb", totalAmount: 520, currency: "EUR", status: "CheckedOut", guests: 4 },
  { id: "r-006", propertyId: "p-mistral-house", guestId: "g-006", checkIn: "2026-03-25", checkOut: "2026-03-30", channel: "vrbo", totalAmount: 1425, currency: "EUR", status: "CheckedOut", guests: 4 },
  { id: "r-007", propertyId: "p-bali-sunset", guestId: "g-007", checkIn: "2026-02-08", checkOut: "2026-02-12", channel: "airbnb", totalAmount: 780, currency: "USD", status: "CheckedOut", guests: 4 },
  { id: "r-008", propertyId: "p-saffron-apartments", guestId: "g-014", checkIn: "2026-03-30", checkOut: "2026-04-04", channel: "booking", totalAmount: 550, currency: "EUR", status: "CheckedOut", guests: 2 },
  { id: "r-009", propertyId: "p-tres-palmas", guestId: "g-010", checkIn: "2026-03-15", checkOut: "2026-03-22", channel: "vrbo", totalAmount: 3780, currency: "USD", status: "CheckedOut", guests: 8 },
  { id: "r-010", propertyId: "p-skye-bothy", guestId: "g-011", checkIn: "2026-01-25", checkOut: "2026-01-30", channel: "direct", totalAmount: 875, currency: "GBP", status: "CheckedOut", guests: 4 },
  { id: "r-011", propertyId: "p-tres-palmas", guestId: "g-012", checkIn: "2026-04-02", checkOut: "2026-04-09", channel: "airbnb", totalAmount: 3780, currency: "USD", status: "CheckedOut", guests: 6 },
  { id: "r-012", propertyId: "p-ember-loft", guestId: "g-015", checkIn: "2026-03-05", checkOut: "2026-03-10", channel: "airbnb", totalAmount: 1200, currency: "USD", status: "CheckedOut", guests: 2 },
  { id: "r-013", propertyId: "p-mistral-house", guestId: "g-009", checkIn: "2026-04-13", checkOut: "2026-04-18", channel: "direct", totalAmount: 1425, currency: "EUR", status: "CheckedOut", guests: 5 },
  { id: "r-014", propertyId: "p-bali-sunset", guestId: "g-016", checkIn: "2026-04-19", checkOut: "2026-04-25", channel: "airbnb", totalAmount: 1170, currency: "USD", status: "CheckedOut", guests: 4 },
  { id: "r-015", propertyId: "p-tangerine-loft", guestId: "g-021", checkIn: "2026-04-04", checkOut: "2026-04-08", channel: "airbnb", totalAmount: 580, currency: "EUR", status: "CheckedOut", guests: 2 },
  { id: "r-016", propertyId: "p-quay-house", guestId: "g-017", checkIn: "2026-04-26", checkOut: "2026-05-01", channel: "direct", totalAmount: 825, currency: "EUR", status: "CheckedOut", guests: 4 },

  // Check-out today (2026-05-07) — guest leaves this morning
  { id: "r-017", propertyId: "p-tangerine-loft", guestId: "g-008", checkIn: "2026-05-02", checkOut: "2026-05-07", channel: "airbnb", totalAmount: 725, currency: "EUR", status: "CheckedIn", guests: 2 },
  { id: "r-018", propertyId: "p-olive-quarter", guestId: "g-027", checkIn: "2026-05-04", checkOut: "2026-05-07", channel: "booking", totalAmount: 390, currency: "EUR", status: "CheckedIn", guests: 3 },

  // In-house on 2026-05-07 (still here)
  { id: "r-019", propertyId: "p-casa-marisol", guestId: "g-018", checkIn: "2026-05-04", checkOut: "2026-05-11", channel: "vrbo", totalAmount: 2940, currency: "EUR", status: "CheckedIn", guests: 6 },
  { id: "r-020", propertyId: "p-bali-sunset", guestId: "g-020", checkIn: "2026-05-05", checkOut: "2026-05-12", channel: "airbnb", totalAmount: 1365, currency: "USD", status: "CheckedIn", guests: 4 },
  { id: "r-021", propertyId: "p-saffron-apartments", guestId: "g-023", checkIn: "2026-05-03", checkOut: "2026-05-08", channel: "booking", totalAmount: 550, currency: "EUR", status: "CheckedIn", guests: 2 },
  { id: "r-022", propertyId: "p-hostel-aurora", guestId: "g-022", checkIn: "2026-05-06", checkOut: "2026-05-09", channel: "direct", totalAmount: 228, currency: "EUR", status: "CheckedIn", guests: 2 },

  // Check-in today (2026-05-07)
  { id: "r-023", propertyId: "p-tangerine-loft", guestId: "g-021", checkIn: "2026-05-07", checkOut: "2026-05-12", channel: "airbnb", totalAmount: 725, currency: "EUR", status: "Confirmed", guests: 2 },
  { id: "r-024", propertyId: "p-olive-quarter", guestId: "g-005", checkIn: "2026-05-07", checkOut: "2026-05-14", channel: "direct", totalAmount: 910, currency: "EUR", status: "Confirmed", guests: 3 },
  { id: "r-025", propertyId: "p-mistral-house", guestId: "g-026", checkIn: "2026-05-07", checkOut: "2026-05-13", channel: "booking", totalAmount: 1710, currency: "EUR", status: "Confirmed", guests: 5 },

  // Future bookings — May
  { id: "r-026", propertyId: "p-tres-palmas", guestId: "g-025", checkIn: "2026-05-12", checkOut: "2026-05-19", channel: "vrbo", totalAmount: 3780, currency: "USD", status: "Confirmed", guests: 7 },
  { id: "r-027", propertyId: "p-ember-loft", guestId: "g-024", checkIn: "2026-05-15", checkOut: "2026-05-20", channel: "airbnb", totalAmount: 1200, currency: "USD", status: "Confirmed", guests: 2 },
  { id: "r-028", propertyId: "p-quay-house", guestId: "g-029", checkIn: "2026-05-18", checkOut: "2026-05-23", channel: "airbnb", totalAmount: 825, currency: "EUR", status: "Confirmed", guests: 3 },
  { id: "r-029", propertyId: "p-saffron-apartments", guestId: "g-014", checkIn: "2026-05-21", checkOut: "2026-05-26", channel: "booking", totalAmount: 550, currency: "EUR", status: "Confirmed", guests: 2 },
  { id: "r-030", propertyId: "p-skye-bothy", guestId: "g-011", checkIn: "2026-05-24", checkOut: "2026-05-29", channel: "direct", totalAmount: 875, currency: "GBP", status: "Confirmed", guests: 4 },

  // Future bookings — June / July
  { id: "r-031", propertyId: "p-casa-marisol", guestId: "g-002", checkIn: "2026-06-08", checkOut: "2026-06-15", channel: "direct", totalAmount: 2940, currency: "EUR", status: "Confirmed", guests: 8 },
  { id: "r-032", propertyId: "p-bali-sunset", guestId: "g-016", checkIn: "2026-06-12", checkOut: "2026-06-22", channel: "airbnb", totalAmount: 1950, currency: "USD", status: "Confirmed", guests: 6 },
  { id: "r-033", propertyId: "p-tangerine-loft", guestId: "g-001", checkIn: "2026-06-20", checkOut: "2026-06-25", channel: "airbnb", totalAmount: 725, currency: "EUR", status: "Confirmed", guests: 2 },
  { id: "r-034", propertyId: "p-mistral-house", guestId: "g-009", checkIn: "2026-07-04", checkOut: "2026-07-14", channel: "vrbo", totalAmount: 2850, currency: "EUR", status: "Confirmed", guests: 6 },
  { id: "r-035", propertyId: "p-tres-palmas", guestId: "g-018", checkIn: "2026-07-10", checkOut: "2026-07-20", channel: "expedia", totalAmount: 5400, currency: "USD", status: "Confirmed", guests: 10 },
  { id: "r-036", propertyId: "p-olive-quarter", guestId: "g-006", checkIn: "2026-07-15", checkOut: "2026-07-22", channel: "booking", totalAmount: 910, currency: "EUR", status: "Confirmed", guests: 4 },
  { id: "r-037", propertyId: "p-hostel-aurora", guestId: "g-013", checkIn: "2026-07-22", checkOut: "2026-07-26", channel: "airbnb", totalAmount: 304, currency: "EUR", status: "Confirmed", guests: 4 },

  // Future — August
  { id: "r-038", propertyId: "p-casa-marisol", guestId: "g-010", checkIn: "2026-08-01", checkOut: "2026-08-08", channel: "vrbo", totalAmount: 2940, currency: "EUR", status: "Confirmed", guests: 7 },
  { id: "r-039", propertyId: "p-bali-sunset", guestId: "g-007", checkIn: "2026-08-05", checkOut: "2026-08-15", channel: "airbnb", totalAmount: 1950, currency: "USD", status: "Confirmed", guests: 6 },
  { id: "r-040", propertyId: "p-skye-bothy", guestId: "g-029", checkIn: "2026-08-10", checkOut: "2026-08-17", channel: "direct", totalAmount: 1225, currency: "GBP", status: "Confirmed", guests: 4 },
];

// ── Rooms / Housekeeping (29) ────────────────────────────────────

export const ROOMS: Room[] = [
  { id: "rm-001", propertyId: "p-tangerine-loft", unitName: "Loft", status: "InProgress", assignee: "Maria", lastUpdatedAt: "2026-05-07T10:12:00Z" },
  { id: "rm-002", propertyId: "p-casa-marisol", unitName: "Master Suite", status: "DoNotDisturb", assignee: "Ana", lastUpdatedAt: "2026-05-07T08:30:00Z" },
  { id: "rm-003", propertyId: "p-casa-marisol", unitName: "Garden Room", status: "DoNotDisturb", assignee: "Ana", lastUpdatedAt: "2026-05-07T08:30:00Z" },
  { id: "rm-004", propertyId: "p-casa-marisol", unitName: "Sea View Room", status: "DoNotDisturb", assignee: "Ana", lastUpdatedAt: "2026-05-07T08:30:00Z" },
  { id: "rm-005", propertyId: "p-casa-marisol", unitName: "Loft", status: "DoNotDisturb", assignee: "Ana", lastUpdatedAt: "2026-05-07T08:30:00Z" },
  { id: "rm-006", propertyId: "p-quay-house", unitName: "Apartment", status: "Clean", assignee: "Sofia", lastUpdatedAt: "2026-05-06T14:50:00Z" },
  { id: "rm-007", propertyId: "p-hostel-aurora", unitName: "Dorm A", status: "InProgress", assignee: "Pedro", lastUpdatedAt: "2026-05-07T09:48:00Z" },
  { id: "rm-008", propertyId: "p-hostel-aurora", unitName: "Dorm B", status: "Clean", assignee: "Pedro", lastUpdatedAt: "2026-05-07T07:20:00Z" },
  { id: "rm-009", propertyId: "p-hostel-aurora", unitName: "Dorm C", status: "Dirty", assignee: "Pedro", lastUpdatedAt: "2026-05-07T11:02:00Z" },
  { id: "rm-010", propertyId: "p-hostel-aurora", unitName: "Dorm D", status: "Clean", lastUpdatedAt: "2026-05-06T16:45:00Z" },
  { id: "rm-011", propertyId: "p-tres-palmas", unitName: "Casita 1", status: "DoNotDisturb", assignee: "Joao", lastUpdatedAt: "2026-05-07T08:00:00Z" },
  { id: "rm-012", propertyId: "p-tres-palmas", unitName: "Casita 2", status: "Clean", assignee: "Joao", lastUpdatedAt: "2026-05-06T13:25:00Z" },
  { id: "rm-013", propertyId: "p-tres-palmas", unitName: "Casita 3", status: "Clean", assignee: "Elena", lastUpdatedAt: "2026-05-06T13:55:00Z" },
  { id: "rm-014", propertyId: "p-tres-palmas", unitName: "Casita 4", status: "Dirty", assignee: "Elena", lastUpdatedAt: "2026-05-07T11:30:00Z" },
  { id: "rm-015", propertyId: "p-saffron-apartments", unitName: "Suite 1", status: "DoNotDisturb", assignee: "Maria", lastUpdatedAt: "2026-05-07T08:00:00Z" },
  { id: "rm-016", propertyId: "p-saffron-apartments", unitName: "Suite 2", status: "Dirty", assignee: "Maria", lastUpdatedAt: "2026-05-07T11:18:00Z" },
  { id: "rm-017", propertyId: "p-saffron-apartments", unitName: "Suite 3", status: "Clean", assignee: "Sofia", lastUpdatedAt: "2026-05-06T15:40:00Z" },
  { id: "rm-018", propertyId: "p-saffron-apartments", unitName: "Suite 4", status: "Clean", assignee: "Sofia", lastUpdatedAt: "2026-05-06T16:00:00Z" },
  { id: "rm-019", propertyId: "p-saffron-apartments", unitName: "Suite 5", status: "InProgress", assignee: "Sofia", lastUpdatedAt: "2026-05-07T10:45:00Z" },
  { id: "rm-020", propertyId: "p-bali-sunset", unitName: "Bungalow North", status: "DoNotDisturb", assignee: "Ana", lastUpdatedAt: "2026-05-07T07:50:00Z" },
  { id: "rm-021", propertyId: "p-bali-sunset", unitName: "Bungalow Centre", status: "Clean", assignee: "Ana", lastUpdatedAt: "2026-05-06T14:10:00Z" },
  { id: "rm-022", propertyId: "p-bali-sunset", unitName: "Bungalow South", status: "Dirty", lastUpdatedAt: "2026-05-07T11:00:00Z" },
  { id: "rm-023", propertyId: "p-ember-loft", unitName: "Loft", status: "Clean", assignee: "Pedro", lastUpdatedAt: "2026-05-06T17:00:00Z" },
  { id: "rm-024", propertyId: "p-mistral-house", unitName: "Master Suite", status: "DoNotDisturb", assignee: "Joao", lastUpdatedAt: "2026-05-07T08:15:00Z" },
  { id: "rm-025", propertyId: "p-mistral-house", unitName: "Olive Room", status: "DoNotDisturb", assignee: "Joao", lastUpdatedAt: "2026-05-07T08:15:00Z" },
  { id: "rm-026", propertyId: "p-mistral-house", unitName: "Garden Room", status: "DoNotDisturb", assignee: "Joao", lastUpdatedAt: "2026-05-07T08:15:00Z" },
  { id: "rm-027", propertyId: "p-olive-quarter", unitName: "Apartment", status: "InProgress", assignee: "Elena", lastUpdatedAt: "2026-05-07T11:50:00Z" },
  { id: "rm-028", propertyId: "p-skye-bothy", unitName: "Bothy", status: "Clean", lastUpdatedAt: "2026-05-04T13:30:00Z" },
  { id: "rm-029", propertyId: "p-costa-loft", unitName: "Loft", status: "Clean", lastUpdatedAt: "2026-04-20T10:00:00Z" },
];

// ── Messages / Inbox (25) ────────────────────────────────────────

export const MESSAGES: Message[] = [
  { id: "m-001", threadId: "t-005", propertyId: "p-tangerine-loft", guestId: "g-008", channel: "airbnb", snippet: "Thank you so much, the loft was perfect…", fullText: "Thank you so much. The loft was perfect, and we left the keys in the lockbox as agreed. The coffee shop you recommended was a highlight!", timestamp: "2026-05-07T09:18:00Z", isRead: false, fromGuest: true },
  { id: "m-002", threadId: "t-009", propertyId: "p-quay-house", guestId: "g-017", channel: "direct", snippet: "Quick question about parking…", fullText: "Quick question about parking for our June stay, is the on-street permit area still free on Sundays? Just want to plan our arrival.", timestamp: "2026-05-07T08:42:00Z", isRead: false, fromGuest: true },
  { id: "m-003", threadId: "t-002", propertyId: "p-casa-marisol", guestId: "g-002", channel: "booking", snippet: "We'd like to extend by two nights…", fullText: "Hi, we'd like to extend our June booking by two nights if possible (June 15 → 17). Are those nights available? Happy to pay the same nightly rate.", timestamp: "2026-05-07T07:30:00Z", isRead: false, fromGuest: true },
  { id: "m-004", threadId: "t-006", propertyId: "p-mistral-house", guestId: "g-009", channel: "vrbo", snippet: "Confirming arrival time tomorrow…", fullText: "Confirming arrival around 4pm tomorrow. We'll text from the autoroute as we get closer. Looking forward to it!", timestamp: "2026-05-06T19:14:00Z", isRead: true, fromGuest: true },
  { id: "m-005", threadId: "t-006", propertyId: "p-mistral-house", guestId: "g-009", channel: "vrbo", snippet: "Sounds great, pool is heated and ready…", fullText: "Sounds great, pool is heated and ready. Lockbox code in the booking confirmation. The bakery on Place Richelme opens at 7am if you're early risers.", timestamp: "2026-05-06T20:02:00Z", isRead: true, fromGuest: false },
  { id: "m-006", threadId: "t-001", propertyId: "p-tangerine-loft", guestId: "g-001", channel: "airbnb", snippet: "Booking confirmed for June…", fullText: "Booking confirmed for June 20–25. So excited to come back!", timestamp: "2026-05-06T14:20:00Z", isRead: true, fromGuest: true },
  { id: "m-007", threadId: "t-007", propertyId: "p-tres-palmas", guestId: "g-012", channel: "airbnb", snippet: "The cenote tour was incredible…", fullText: "The cenote tour was incredible, thanks for the recommendation. Already planning a return next year.", timestamp: "2026-05-05T22:08:00Z", isRead: true, fromGuest: true },
  { id: "m-008", threadId: "t-008", propertyId: "p-bali-sunset", guestId: "g-016", channel: "airbnb", snippet: "Wifi password reminder?", fullText: "Wifi password reminder? It was in the welcome book but I can't find it now.", timestamp: "2026-05-06T11:45:00Z", isRead: true, fromGuest: true },
  { id: "m-009", threadId: "t-008", propertyId: "p-bali-sunset", guestId: "g-016", channel: "airbnb", snippet: "It's Sunset2026! No spaces…", fullText: "It's Sunset2026! No spaces. The coffee table book on the shelf has all the local recommendations if you missed it on arrival.", timestamp: "2026-05-06T11:51:00Z", isRead: true, fromGuest: false },
  { id: "m-010", threadId: "t-003", propertyId: "p-saffron-apartments", guestId: "g-003", channel: "booking", snippet: "Thank you for the lovely stay…", fullText: "Thank you for the lovely stay. The rooftop breakfast was the highlight. I've left a review.", timestamp: "2026-03-19T16:00:00Z", isRead: true, fromGuest: true },
  { id: "m-011", threadId: "t-004", propertyId: "p-olive-quarter", guestId: "g-005", channel: "airbnb", snippet: "Arriving today around 7pm…", fullText: "Arriving today around 7pm. The Acropolis view from the balcony was the reason we picked this place, really looking forward to it.", timestamp: "2026-05-07T10:30:00Z", isRead: false, fromGuest: true },
  { id: "m-012", threadId: "t-010", propertyId: "p-hostel-aurora", guestId: "g-022", channel: "direct", snippet: "Bike rental booked for tomorrow…", fullText: "Bike rental booked for tomorrow morning. Forecast looks good. Will be back by 6pm.", timestamp: "2026-05-06T20:30:00Z", isRead: true, fromGuest: true },
  { id: "m-013", threadId: "t-011", propertyId: "p-saffron-apartments", guestId: "g-023", channel: "booking", snippet: "Late checkout possible?", fullText: "Late checkout possible tomorrow? Our flight isn't until 6pm. Happy to pay if there's a fee.", timestamp: "2026-05-07T11:15:00Z", isRead: false, fromGuest: true },
  { id: "m-014", threadId: "t-012", propertyId: "p-ember-loft", guestId: "g-024", channel: "airbnb", snippet: "Checking in mid-May, any tips?", fullText: "Checking in mid-May, any tips for the area? First time in Brooklyn for me.", timestamp: "2026-05-04T13:00:00Z", isRead: true, fromGuest: true },
  { id: "m-015", threadId: "t-012", propertyId: "p-ember-loft", guestId: "g-024", channel: "airbnb", snippet: "Welcome guide is in your booking…", fullText: "Welcome guide is in your booking confirmation, coffee shops and dinner spots within five blocks, plus the L-train stops we recommend. Let me know if you have specific food preferences.", timestamp: "2026-05-04T14:22:00Z", isRead: true, fromGuest: false },
  { id: "m-016", threadId: "t-013", propertyId: "p-tres-palmas", guestId: "g-025", channel: "vrbo", snippet: "Confirming the booking for May 12…", fullText: "Confirming the booking for May 12–19. Six adults, one child. Will any of the casitas have a pack-and-play available?", timestamp: "2026-05-06T18:00:00Z", isRead: true, fromGuest: true },
  { id: "m-017", threadId: "t-013", propertyId: "p-tres-palmas", guestId: "g-025", channel: "vrbo", snippet: "Yes, Casita 1 has one ready…", fullText: "Yes, Casita 1 has a pack-and-play stored in the wardrobe. We'll set it up before arrival. Anything else, just ask.", timestamp: "2026-05-06T18:34:00Z", isRead: true, fromGuest: false },
  { id: "m-018", threadId: "t-014", propertyId: "p-skye-bothy", guestId: "g-011", channel: "direct", snippet: "Booking confirmed for May 24…", fullText: "Booking confirmed for May 24–29. Bringing the dog this time, confirming the pet fee is paid.", timestamp: "2026-05-05T16:48:00Z", isRead: true, fromGuest: true },
  { id: "m-019", threadId: "t-015", propertyId: "p-mistral-house", guestId: "g-026", channel: "booking", snippet: "Two questions before tomorrow…", fullText: "Two questions before tomorrow's check-in: (1) Is there parking on-site or do we need to find street parking? (2) The pool: is it open and heated?", timestamp: "2026-05-07T07:55:00Z", isRead: false, fromGuest: true },
  { id: "m-020", threadId: "t-016", propertyId: "p-quay-house", guestId: "g-029", channel: "airbnb", snippet: "Looking forward to the May stay…", fullText: "Looking forward to the May stay! The harbour view was the reason we picked this. Fingers crossed for sunny weather.", timestamp: "2026-05-03T11:00:00Z", isRead: true, fromGuest: true },
  { id: "m-021", threadId: "t-017", propertyId: "p-bali-sunset", guestId: "g-007", channel: "airbnb", snippet: "Thinking about a longer August stay…", fullText: "Thinking about a longer August stay, would 10 nights work? Same rate or is there a long-stay discount?", timestamp: "2026-05-06T15:30:00Z", isRead: true, fromGuest: true },
  { id: "m-022", threadId: "t-017", propertyId: "p-bali-sunset", guestId: "g-007", channel: "airbnb", snippet: "Yes, 10% off for stays of 10+ nights…", fullText: "Yes, 10% off for stays of 10+ nights. I'll send a special offer through Airbnb. Same dates as we discussed?", timestamp: "2026-05-06T16:02:00Z", isRead: true, fromGuest: false },
  { id: "m-023", threadId: "t-018", propertyId: "p-saffron-apartments", guestId: "g-014", channel: "booking", snippet: "Tour recommendations?", fullText: "Tour recommendations for Marrakech medina? First-time visitors, want to avoid tourist traps.", timestamp: "2026-05-04T09:18:00Z", isRead: true, fromGuest: true },
  { id: "m-024", threadId: "t-019", propertyId: "p-tangerine-loft", guestId: "g-021", channel: "airbnb", snippet: "Arriving this evening: code?", fullText: "Arriving this evening: could you confirm the door code one more time? Want to make sure I have it before I lose signal.", timestamp: "2026-05-07T11:48:00Z", isRead: false, fromGuest: true },
  { id: "m-025", threadId: "t-020", propertyId: "p-casa-marisol", guestId: "g-018", channel: "vrbo", snippet: "All settled in, the place is gorgeous…", fullText: "All settled in, the place is gorgeous. The pool is exactly as described. Thanks for the welcome basket!", timestamp: "2026-05-04T18:45:00Z", isRead: true, fromGuest: true },
];

// ── Aggregates / Overview KPIs ───────────────────────────────────

export const OVERVIEW_KPIS: OverviewKPIs = {
  occupancyTonight: 73,                 // %
  revenueMTD: 18420,                    // USD-equivalent
  revenuePriorMonthSamePeriod: 16280,
  checkInsToday: 3,                     // r-023, r-024, r-025
  checkOutsToday: 2,                    // r-017, r-018
  unansweredMessages: 6,                // unread + fromGuest
  currency: "USD",
};

/** 30-day rolling occupancy trend (Apr 8 → May 7, 2026). */
export const OCCUPANCY_TREND: OccupancyTrendPoint[] = [
  { date: "2026-04-08", occupancyPct: 64 }, { date: "2026-04-09", occupancyPct: 67 },
  { date: "2026-04-10", occupancyPct: 70 }, { date: "2026-04-11", occupancyPct: 76 },
  { date: "2026-04-12", occupancyPct: 78 }, { date: "2026-04-13", occupancyPct: 71 },
  { date: "2026-04-14", occupancyPct: 68 }, { date: "2026-04-15", occupancyPct: 65 },
  { date: "2026-04-16", occupancyPct: 69 }, { date: "2026-04-17", occupancyPct: 75 },
  { date: "2026-04-18", occupancyPct: 81 }, { date: "2026-04-19", occupancyPct: 84 },
  { date: "2026-04-20", occupancyPct: 79 }, { date: "2026-04-21", occupancyPct: 72 },
  { date: "2026-04-22", occupancyPct: 70 }, { date: "2026-04-23", occupancyPct: 73 },
  { date: "2026-04-24", occupancyPct: 78 }, { date: "2026-04-25", occupancyPct: 82 },
  { date: "2026-04-26", occupancyPct: 80 }, { date: "2026-04-27", occupancyPct: 74 },
  { date: "2026-04-28", occupancyPct: 71 }, { date: "2026-04-29", occupancyPct: 69 },
  { date: "2026-04-30", occupancyPct: 72 }, { date: "2026-05-01", occupancyPct: 76 },
  { date: "2026-05-02", occupancyPct: 79 }, { date: "2026-05-03", occupancyPct: 81 },
  { date: "2026-05-04", occupancyPct: 78 }, { date: "2026-05-05", occupancyPct: 75 },
  { date: "2026-05-06", occupancyPct: 74 }, { date: "2026-05-07", occupancyPct: 73 },
];

// ── Analytics / Revenue ──────────────────────────────────────────

export const ANALYTICS_KPIS: AnalyticsKPIs = {
  revPAR: 142,                  // 30-day avg
  revPARPriorPeriod: 124,
  ADR: 198,
  ADRPriorPeriod: 188,
  occupancyPct: 73,
  occupancyPriorPct: 67,
  currency: "USD",
};

export const BOOKING_SOURCES: BookingSourceSlice[] = [
  { channel: "airbnb",  pct: 28, amount: 24600 },
  { channel: "booking", pct: 35, amount: 31200 },
  { channel: "vrbo",    pct: 17, amount: 14800 },
  { channel: "expedia", pct: 8,  amount: 6900 },
  { channel: "direct",  pct: 22, amount: 19400 },
];

/** Top-revenue properties (rolling 30 days). */
export const TOP_PROPERTIES: TopProperty[] = [
  { propertyId: "p-tres-palmas",         rank: 1, revenue: 11540, occupancyPct: 81 },
  { propertyId: "p-casa-marisol",        rank: 2, revenue: 9870,  occupancyPct: 76 },
  { propertyId: "p-mistral-house",       rank: 3, revenue: 6120,  occupancyPct: 73 },
  { propertyId: "p-bali-sunset",         rank: 4, revenue: 5840,  occupancyPct: 84 },
  { propertyId: "p-saffron-apartments",  rank: 5, revenue: 4790,  occupancyPct: 69 },
];

export const LEAD_TIME_BUCKETS: LeadTimeBucket[] = [
  { label: "0-7 days",   bookings: 12 },
  { label: "8-21 days",  bookings: 18 },
  { label: "22-60 days", bookings: 24 },
  { label: "61-90 days", bookings: 9 },
  { label: "90+ days",   bookings: 7 },
];

// ── Helper lookups ───────────────────────────────────────────────

export function findProperty(id: string): Property | undefined {
  return PROPERTIES.find((p) => p.id === id);
}

export function findGuest(id: string): Guest | undefined {
  return GUESTS.find((g) => g.id === id);
}

export function findChannel(id: ChannelId): Channel | undefined {
  return CHANNELS.find((c) => c.id === id);
}

/** Reservations whose check-in is the demo "today". */
export function todaysCheckIns(): Reservation[] {
  return RESERVATIONS.filter((r) => r.checkIn === DEMO_TODAY);
}

/** Reservations whose check-out is the demo "today". */
export function todaysCheckOuts(): Reservation[] {
  return RESERVATIONS.filter((r) => r.checkOut === DEMO_TODAY);
}

/** Reservations currently in-house on the demo "today". */
export function inHouseReservations(): Reservation[] {
  return RESERVATIONS.filter((r) => r.checkIn <= DEMO_TODAY && r.checkOut > DEMO_TODAY && r.status === "CheckedIn");
}

/** Unread guest-originated messages — drives the inbox badge. */
export function unreadGuestMessages(): Message[] {
  return MESSAGES.filter((m) => !m.isRead && m.fromGuest);
}

/** ISO 3166-1 alpha-2 → flag emoji. */
export function flagEmoji(countryCode: string): string {
  if (countryCode.length !== 2) return "🏳️";
  const A = 0x1f1e6;
  const code = countryCode.toUpperCase();
  return String.fromCodePoint(A + code.charCodeAt(0) - 65, A + code.charCodeAt(1) - 65);
}
