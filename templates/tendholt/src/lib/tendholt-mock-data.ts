/* DEMO_CONTENT
 * All data below is fictional sample data for Tendholt.
 * Replace with real data from your backend / API.
 * See CUSTOMIZATION.md and DEMO_CONTENT.md for guidance.
 */

export type LoyaltyTier = "None" | "Bronze" | "Silver" | "Gold";
export type BookingStatus = "confirmed" | "unconfirmed" | "completed" | "cancelled" | "no-show";
export type ReviewPlatform = "Google" | "Facebook";

export interface MockClient {
  id: string;
  name: string;
  initials: string;
  email: string;
  phone: string;
  since: string;
  visits: number;
  lifetimeSpend: number;
  loyaltyTier: LoyaltyTier;
  lastService: string;
  notes: string;
}

export interface MockBooking {
  id: string;
  clientId: string;
  clientName: string;
  clientInitials: string;
  service: string;
  date: string;
  time: string;
  duration: number;
  status: BookingStatus;
  amount: number;
  depositPaid: boolean;
  notes: string;
}

export interface MockService {
  id: string;
  name: string;
  category: string;
  duration: number;
  price: number;
  description: string;
  active: boolean;
  onlineBooking: boolean;
}

export interface MockPayment {
  id: string;
  clientName: string;
  clientInitials: string;
  service: string;
  date: string;
  amount: number;
  type: "full" | "deposit" | "tip" | "refund";
  method: "card" | "cash";
  status: "paid" | "outstanding" | "refunded";
}

export interface MockReview {
  id: string;
  clientName: string;
  clientInitials: string;
  platform: ReviewPlatform;
  rating: number;
  comment: string;
  date: string;
  replied: boolean;
}

export const MOCK_CLIENTS: MockClient[] = [
  { id: "c1", name: "Sarah Mitchell", initials: "SM", email: "sarah.m@email.com", phone: "+44 7700 900001", since: "Jan 2023", visits: 48, lifetimeSpend: 2160, loyaltyTier: "Gold", lastService: "Deep Tissue Massage", notes: "Prefers firm pressure. Allergic to lavender." },
  { id: "c2", name: "James Okafor", initials: "JO", email: "james.o@email.com", phone: "+44 7700 900002", since: "Mar 2023", visits: 31, lifetimeSpend: 1395, loyaltyTier: "Silver", lastService: "Sports Massage", notes: "Tight left shoulder from desk work." },
  { id: "c3", name: "Priya Sharma", initials: "PS", email: "priya.s@email.com", phone: "+44 7700 900003", since: "Jun 2023", visits: 22, lifetimeSpend: 990, loyaltyTier: "Silver", lastService: "Swedish Massage", notes: "" },
  { id: "c4", name: "Tom Fletcher", initials: "TF", email: "tom.f@email.com", phone: "+44 7700 900004", since: "Aug 2023", visits: 14, lifetimeSpend: 630, loyaltyTier: "Bronze", lastService: "Hot Stone Massage", notes: "Books every 3 weeks." },
  { id: "c5", name: "Aisha Khan", initials: "AK", email: "aisha.k@email.com", phone: "+44 7700 900005", since: "Oct 2023", visits: 10, lifetimeSpend: 450, loyaltyTier: "Bronze", lastService: "Aromatherapy Massage", notes: "" },
  { id: "c6", name: "Marcus Webb", initials: "MW", email: "marcus.w@email.com", phone: "+44 7700 900006", since: "Nov 2023", visits: 7, lifetimeSpend: 315, loyaltyTier: "None", lastService: "Deep Tissue Massage", notes: "First-time client: offered Gold tier card." },
  { id: "c7", name: "Lisa Chen", initials: "LC", email: "lisa.c@email.com", phone: "+44 7700 900007", since: "Jan 2024", visits: 5, lifetimeSpend: 225, loyaltyTier: "None", lastService: "Swedish Massage", notes: "" },
  { id: "c8", name: "Daniel Roy", initials: "DR", email: "daniel.r@email.com", phone: "+44 7700 900008", since: "Feb 2024", visits: 3, lifetimeSpend: 135, loyaltyTier: "None", lastService: "Sports Massage", notes: "Runner: focus on legs and calves." },
];

export const MOCK_BOOKINGS: MockBooking[] = [
  { id: "b1", clientId: "c1", clientName: "Sarah Mitchell", clientInitials: "SM", service: "Deep Tissue Massage", date: "2026-05-14", time: "09:00", duration: 60, status: "confirmed", amount: 75, depositPaid: true, notes: "" },
  { id: "b2", clientId: "c3", clientName: "Priya Sharma", clientInitials: "PS", service: "Swedish Massage", date: "2026-05-14", time: "10:15", duration: 60, status: "confirmed", amount: 65, depositPaid: true, notes: "First booking this month." },
  { id: "b3", clientId: "c5", clientName: "Aisha Khan", clientInitials: "AK", service: "Aromatherapy Massage", date: "2026-05-14", time: "11:30", duration: 90, status: "unconfirmed", amount: 95, depositPaid: false, notes: "" },
  { id: "b4", clientId: "c2", clientName: "James Okafor", clientInitials: "JO", service: "Sports Massage", date: "2026-05-14", time: "13:00", duration: 60, status: "confirmed", amount: 75, depositPaid: true, notes: "Shoulder focus." },
  { id: "b5", clientId: "c7", clientName: "Lisa Chen", clientInitials: "LC", service: "Swedish Massage", date: "2026-05-14", time: "14:30", duration: 60, status: "confirmed", amount: 65, depositPaid: true, notes: "" },
  { id: "b6", clientId: "c4", clientName: "Tom Fletcher", clientInitials: "TF", service: "Hot Stone Massage", date: "2026-05-15", time: "10:00", duration: 90, status: "confirmed", amount: 95, depositPaid: true, notes: "" },
  { id: "b7", clientId: "c6", clientName: "Marcus Webb", clientInitials: "MW", service: "Deep Tissue Massage", date: "2026-05-15", time: "13:00", duration: 60, status: "unconfirmed", amount: 75, depositPaid: false, notes: "" },
  { id: "b8", clientId: "c8", clientName: "Daniel Roy", clientInitials: "DR", service: "Sports Massage", date: "2026-05-16", time: "09:00", duration: 60, status: "confirmed", amount: 75, depositPaid: true, notes: "" },
  { id: "b9", clientId: "c1", clientName: "Sarah Mitchell", clientInitials: "SM", service: "Deep Tissue Massage", date: "2026-05-07", time: "09:00", duration: 60, status: "completed", amount: 75, depositPaid: true, notes: "" },
  { id: "b10", clientId: "c2", clientName: "James Okafor", clientInitials: "JO", service: "Sports Massage", date: "2026-05-06", time: "11:00", duration: 60, status: "completed", amount: 75, depositPaid: true, notes: "" },
  { id: "b11", clientId: "c3", clientName: "Priya Sharma", clientInitials: "PS", service: "Swedish Massage", date: "2026-05-05", time: "14:00", duration: 60, status: "completed", amount: 65, depositPaid: true, notes: "" },
  { id: "b12", clientId: "c6", clientName: "Marcus Webb", clientInitials: "MW", service: "Deep Tissue Massage", date: "2026-05-04", time: "10:00", duration: 60, status: "no-show", amount: 75, depositPaid: true, notes: "Deposit retained." },
  { id: "b13", clientId: "c7", clientName: "Lisa Chen", clientInitials: "LC", service: "Swedish Massage", date: "2026-05-02", time: "13:00", duration: 60, status: "cancelled", amount: 65, depositPaid: false, notes: "24h notice, refunded." },
];

export const MOCK_SERVICES: MockService[] = [
  { id: "s1", name: "Swedish Massage", category: "Massage", duration: 60, price: 65, description: "Full-body relaxation massage using long, flowing strokes.", active: true, onlineBooking: true },
  { id: "s2", name: "Deep Tissue Massage", category: "Massage", duration: 60, price: 75, description: "Targets deep muscle tension and chronic pain areas.", active: true, onlineBooking: true },
  { id: "s3", name: "Sports Massage", category: "Massage", duration: 60, price: 75, description: "Focuses on muscle groups used in athletic activity.", active: true, onlineBooking: true },
  { id: "s4", name: "Aromatherapy Massage", category: "Massage", duration: 90, price: 95, description: "Relaxation massage with therapeutic essential oils.", active: true, onlineBooking: true },
  { id: "s5", name: "Hot Stone Massage", category: "Massage", duration: 90, price: 95, description: "Heated basalt stones combined with massage techniques.", active: true, onlineBooking: true },
  { id: "s6", name: "Prenatal Massage", category: "Specialist", duration: 60, price: 80, description: "Safe and supportive massage for expectant mothers.", active: true, onlineBooking: true },
  { id: "s7", name: "Reflexology", category: "Specialist", duration: 45, price: 55, description: "Pressure point therapy on the feet and hands.", active: true, onlineBooking: false },
  { id: "s8", name: "30-min Neck & Shoulder", category: "Express", duration: 30, price: 40, description: "Targeted relief for upper body tension.", active: true, onlineBooking: true },
  { id: "s9", name: "Monthly Wellness Package", category: "Package", duration: 240, price: 220, description: "4 x 60-min Swedish or Deep Tissue, book across the month.", active: true, onlineBooking: false },
  { id: "s10", name: "Couples Massage", category: "Special", duration: 60, price: 150, description: "Side-by-side massage for two: advanced booking required.", active: false, onlineBooking: false },
];

export const MOCK_PAYMENTS: MockPayment[] = [
  { id: "p1", clientName: "Sarah Mitchell", clientInitials: "SM", service: "Deep Tissue Massage", date: "2026-05-07", amount: 75, type: "full", method: "card", status: "paid" },
  { id: "p2", clientName: "James Okafor", clientInitials: "JO", service: "Sports Massage", date: "2026-05-06", amount: 75, type: "full", method: "card", status: "paid" },
  { id: "p3", clientName: "Priya Sharma", clientInitials: "PS", service: "Swedish Massage", date: "2026-05-05", amount: 65, type: "full", method: "card", status: "paid" },
  { id: "p4", clientName: "Aisha Khan", clientInitials: "AK", service: "Aromatherapy Massage", date: "2026-05-14", amount: 25, type: "deposit", method: "card", status: "paid" },
  { id: "p5", clientName: "Tom Fletcher", clientInitials: "TF", service: "Hot Stone Massage", date: "2026-05-15", amount: 25, type: "deposit", method: "card", status: "paid" },
  { id: "p6", clientName: "Sarah Mitchell", clientInitials: "SM", service: "Deep Tissue Massage", date: "2026-05-14", amount: 25, type: "deposit", method: "card", status: "paid" },
  { id: "p7", clientName: "James Okafor", clientInitials: "JO", service: "Sports Massage", date: "2026-05-14", amount: 25, type: "deposit", method: "card", status: "paid" },
  { id: "p8", clientName: "Lisa Chen", clientInitials: "LC", service: "Swedish Massage", date: "2026-05-14", amount: 25, type: "deposit", method: "card", status: "paid" },
  { id: "p9", clientName: "Marcus Webb", clientInitials: "MW", service: "Deep Tissue Massage", date: "2026-04-30", amount: 75, type: "full", method: "card", status: "outstanding" },
  { id: "p10", clientName: "Daniel Roy", clientInitials: "DR", service: "Sports Massage", date: "2026-05-03", amount: 75, type: "full", method: "card", status: "paid" },
];

export const MOCK_REVIEWS: MockReview[] = [
  { id: "r1", clientName: "Sarah Mitchell", clientInitials: "SM", platform: "Google", rating: 5, comment: "Absolutely wonderful. Best deep tissue massage I've had. They really understood exactly where I needed work. Will keep booking!", date: "May 8, 2026", replied: true },
  { id: "r2", clientName: "James Okafor", clientInitials: "JO", platform: "Google", rating: 5, comment: "Brilliant sports massage. My shoulder has been so much better since. Highly recommend to anyone with office posture problems.", date: "May 6, 2026", replied: false },
  { id: "r3", clientName: "Priya Sharma", clientInitials: "PS", platform: "Facebook", rating: 5, comment: "So relaxing and professional. The studio is beautiful and the booking was really easy. I'll be back every month!", date: "May 5, 2026", replied: true },
  { id: "r4", clientName: "Tom Fletcher", clientInitials: "TF", platform: "Google", rating: 4, comment: "Really good hot stone massage. Only minor thing was the room was slightly cool at the start, but otherwise great.", date: "Apr 28, 2026", replied: true },
  { id: "r5", clientName: "Aisha Khan", clientInitials: "AK", platform: "Facebook", rating: 5, comment: "The aromatherapy was heavenly. I've been recommending this place to all my friends. So worth it!", date: "Apr 20, 2026", replied: false },
  { id: "r6", clientName: "Daniel Roy", clientInitials: "DR", platform: "Google", rating: 5, comment: "First time here. The sports massage focused exactly on my trouble areas. Already booked again.", date: "Apr 15, 2026", replied: true },
  { id: "r7", clientName: "Lisa Chen", clientInitials: "LC", platform: "Google", rating: 4, comment: "Great swedish massage, very relaxing. Parking nearby can be tricky but the experience inside was excellent.", date: "Apr 10, 2026", replied: false },
  { id: "r8", clientName: "Marcus Webb", clientInitials: "MW", platform: "Facebook", rating: 3, comment: "Good massage but I found the room a bit cold. Would probably return but hoping for a warmer session.", date: "Apr 2, 2026", replied: true },
];

/** 7-day rolling revenue data for the dashboard chart. */
export const REVENUE_7_DAY = [
  { day: "Mon", revenue: 290 },
  { day: "Tue", revenue: 215 },
  { day: "Wed", revenue: 375 },
  { day: "Thu", revenue: 140 },
  { day: "Fri", revenue: 430 },
  { day: "Sat", revenue: 520 },
  { day: "Sun", revenue: 180 },
] as const;

/** Month-to-date revenue by week for the payments chart. */
export const REVENUE_MONTHLY = [
  { week: "Week 1", revenue: 945 },
  { week: "Week 2", revenue: 1230 },
  { week: "Week 3", revenue: 875 },
  { week: "Week 4 (current)", revenue: 620 },
] as const;
