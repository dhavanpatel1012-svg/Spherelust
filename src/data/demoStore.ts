import { Enquiry, EnquiryNote, EnquiryStatus, UserProfile } from "../types";

// ============================================================================
// LOCAL PREVIEW / SAMPLE DATA REPOSITORY
// Used ONLY when VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY are not configured.
// Password verification uses Web Crypto SHA-256 with per-user salt (never plaintext).
// ============================================================================

const KEYS = {
  users: "spherelust_demo_users_v1",
  session: "spherelust_demo_session_v1",
  enquiries: "spherelust_demo_enquiries_v1",
  savedDestinations: "spherelust_demo_saved_dest_v1",
  savedTours: "spherelust_demo_saved_tours_v1",
};

interface StoredDemoUser extends UserProfile {
  passwordHash: string;
  salt: string;
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

const SEED_ENQUIRIES: Enquiry[] = [
  {
    id: "enq-seed-1",
    enquiryCode: "SPL-261218-A4F91",
    userId: "demo-customer-001",
    enquiryType: "plan_my_trip",
    status: "contacted",
    fullName: "Aarav Mehta",
    email: "demo@spherelust.travel",
    phone: "+91 98200 11223",
    country: "India",
    destinationId: "dest-bali",
    destinationName: "Bali",
    tourPackageId: "tour-bali-1",
    selectedPackageTitle: "Emerald Reefs & Ubud Escape",
    departureCity: "Mumbai (BOM)",
    departureDate: "2027-02-14",
    returnDate: "2027-02-20",
    adults: 2,
    children: 0,
    hotelPreference: "4-Star Hotels — Alaya Resort Ubud",
    flightPreference: "Singapore Airlines — Economy",
    travelBudget: "₹1,50,000 – ₹2,50,000",
    specialRequests: "Honeymoon flower decor and Menjangan Island snorkeling day.",
    dietaryPreferences: "Vegetarian",
    otherRequirements: "Prefer late afternoon airport transfer.",
    estimatedCostInr: 190050,
    consultantResponse:
      "Hi Aarav! We have reserved tentative availability with Alaya Resort Ubud and prepared two flight options via Singapore. Calling you at 4 PM IST today.",
    notes: [
      {
        id: "note-seed-1",
        enquiryId: "enq-seed-1",
        authorName: "Riya Kapoor (Consultant)",
        note: "Hi Aarav! We have reserved tentative availability with Alaya Resort Ubud and prepared two flight options via Singapore. Calling you at 4 PM IST today.",
        isCustomerVisible: true,
        createdAt: "2026-12-19T08:30:00Z",
      },
      {
        id: "note-seed-2",
        enquiryId: "enq-seed-1",
        authorName: "Riya Kapoor (Consultant)",
        note: "Vendor quoted 8% lower rate for Alaya Suite upgrade during Feb dates.",
        isCustomerVisible: false,
        createdAt: "2026-12-19T08:35:00Z",
      },
    ],
    createdAt: "2026-12-18T11:20:00Z",
    updatedAt: "2026-12-19T08:35:00Z",
  },
  {
    id: "enq-seed-2",
    enquiryCode: "SPL-261220-B7C14",
    userId: "demo-customer-001",
    enquiryType: "enquire_now",
    status: "confirmed",
    fullName: "Aarav Mehta",
    email: "demo@spherelust.travel",
    phone: "+91 98200 11223",
    country: "India",
    destinationId: "dest-maldives",
    destinationName: "Maldives",
    tourPackageId: "tour-maldives-1",
    selectedPackageTitle: "Overwater Lagoon Sanctuary",
    departureCity: "Bengaluru (BLR)",
    departureDate: "2027-04-03",
    returnDate: "2027-04-07",
    adults: 2,
    children: 0,
    hotelPreference: "Luxury Resorts — Baros Maldives",
    flightPreference: "IndiGo — Direct Economy",
    travelBudget: "₹2,50,000 – ₹4,00,000",
    specialRequests: "Private sunset dolphin cruise if weather permits.",
    dietaryPreferences: "No preference",
    otherRequirements: "",
    estimatedCostInr: 348000,
    consultantResponse:
      "Proposal approved! Your itinerary dossier for Baros Maldives and speedboat schedule has been sent to your email.",
    notes: [],
    createdAt: "2026-12-20T09:10:00Z",
    updatedAt: "2026-12-21T16:40:00Z",
  },
  {
    id: "enq-seed-3",
    enquiryCode: "SPL-261222-D9E02",
    userId: null,
    enquiryType: "callback_request",
    status: "new",
    fullName: "Priya Nair",
    email: "priya.nair@example.com",
    phone: "+91 98450 55678",
    country: "India",
    destinationId: "dest-swiss",
    destinationName: "Swiss Alps",
    tourPackageId: "tour-swiss-1",
    selectedPackageTitle: "Alpine Peaks & Scenic Rail",
    departureCity: "Bengaluru (BLR)",
    departureDate: "2027-05-18",
    returnDate: "2027-05-25",
    adults: 2,
    children: 2,
    hotelPreference: "4-Star Hotels — The Hey Hotel",
    flightPreference: "Lufthansa — Economy",
    travelBudget: "₹6,00,000+",
    specialRequests: "Connecting family rooms in Interlaken & Swiss Travel Pass guidance.",
    dietaryPreferences: "Indian Vegetarian",
    otherRequirements: "First Europe trip with kids aged 8 and 11.",
    estimatedCostInr: 721980,
    consultantResponse: "",
    notes: [],
    createdAt: "2026-12-22T14:05:00Z",
    updatedAt: "2026-12-22T14:05:00Z",
  },
  {
    id: "enq-seed-4",
    enquiryCode: "SPL-261221-F1K88",
    userId: null,
    enquiryType: "enquire_now",
    status: "pending",
    fullName: "Kabir Sharma",
    email: "kabir.sharma@example.com",
    phone: "+91 99100 33445",
    country: "India",
    destinationId: "dest-tokyo",
    destinationName: "Tokyo",
    tourPackageId: "tour-tokyo-1",
    selectedPackageTitle: "Tokyo Shrines & Neon Pulse",
    departureCity: "New Delhi (DEL)",
    departureDate: "2027-03-29",
    returnDate: "2027-04-04",
    adults: 2,
    children: 0,
    hotelPreference: "5-Star Hotels — Palace Hotel Tokyo",
    flightPreference: "Japan Airlines — Economy",
    travelBudget: "₹4,00,000 – ₹6,00,000",
    specialRequests: "Peak cherry blossom season — prefer Shibuya & Marunouchi spots.",
    dietaryPreferences: "Halal friendly where possible",
    otherRequirements: "Need Japan eVISA checklist.",
    estimatedCostInr: 499800,
    consultantResponse: "Checking sakura-season room blocks at Palace Hotel Tokyo.",
    notes: [],
    createdAt: "2026-12-21T07:50:00Z",
    updatedAt: "2026-12-22T10:15:00Z",
  },
];

export async function ensureDemoSeeded(): Promise<void> {
  const existingUsers = readJson<StoredDemoUser[]>(KEYS.users, []);
  if (existingUsers.length === 0) {
    const custSalt = "spl-cust-2026";
    const adminSalt = "spl-admin-2026";
    const seeded: StoredDemoUser[] = [
      {
        id: "demo-customer-001",
        fullName: "Aarav Mehta",
        email: "demo@spherelust.travel",
        phone: "+91 98200 11223",
        country: "India",
        role: "customer",
        createdAt: "2026-11-15T10:00:00Z",
        salt: custSalt,
        passwordHash: await hashPassword("Travel@123", custSalt),
      },
      {
        id: "demo-admin-001",
        fullName: "Spherelust Admin",
        email: "admin@spherelust.travel",
        phone: "+91 98765 43210",
        country: "India",
        role: "admin",
        createdAt: "2026-10-01T08:00:00Z",
        salt: adminSalt,
        passwordHash: await hashPassword("Admin@123", adminSalt),
      },
    ];
    writeJson(KEYS.users, seeded);
  }

  const existingEnquiries = readJson<Enquiry[]>(KEYS.enquiries, []);
  if (existingEnquiries.length === 0) {
    writeJson(KEYS.enquiries, SEED_ENQUIRIES);
  }
}

export function getDemoUsers(): StoredDemoUser[] {
  return readJson<StoredDemoUser[]>(KEYS.users, []);
}

export function saveDemoUsers(users: StoredDemoUser[]): void {
  writeJson(KEYS.users, users);
}

export function getDemoSessionUserId(): string | null {
  try {
    return (
      localStorage.getItem(KEYS.session) ||
      sessionStorage.getItem(KEYS.session) ||
      null
    );
  } catch {
    return null;
  }
}

export function setDemoSession(userId: string | null, remember = true): void {
  try {
    localStorage.removeItem(KEYS.session);
    sessionStorage.removeItem(KEYS.session);
    if (userId) {
      if (remember) localStorage.setItem(KEYS.session, userId);
      else sessionStorage.setItem(KEYS.session, userId);
    }
  } catch {
    // ignore
  }
}

export function stripSecret(user: StoredDemoUser): UserProfile {
  const { passwordHash, salt, ...safe } = user;
  return safe;
}

export function getDemoEnquiries(): Enquiry[] {
  return readJson<Enquiry[]>(KEYS.enquiries, SEED_ENQUIRIES);
}

export function saveDemoEnquiries(list: Enquiry[]): void {
  writeJson(KEYS.enquiries, list);
}

export function addDemoEnquiryNote(
  enquiryId: string,
  noteText: string,
  authorName: string,
  isCustomerVisible: boolean
): EnquiryNote {
  const note: EnquiryNote = {
    id: `note-${crypto.randomUUID().slice(0, 8)}`,
    enquiryId,
    authorName,
    note: noteText,
    isCustomerVisible,
    createdAt: new Date().toISOString(),
  };
  const list = getDemoEnquiries();
  const updated = list.map((e) => {
    if (e.id !== enquiryId) return e;
    const notes = [...(e.notes || []), note];
    return {
      ...e,
      notes,
      consultantResponse: isCustomerVisible ? noteText : e.consultantResponse,
      updatedAt: new Date().toISOString(),
    };
  });
  saveDemoEnquiries(updated);
  return note;
}

export function updateDemoEnquiryStatus(
  enquiryId: string,
  status: EnquiryStatus
): void {
  const list = getDemoEnquiries();
  saveDemoEnquiries(
    list.map((e) =>
      e.id === enquiryId
        ? { ...e, status, updatedAt: new Date().toISOString() }
        : e
    )
  );
}

export function deleteDemoEnquiry(enquiryId: string): void {
  saveDemoEnquiries(getDemoEnquiries().filter((e) => e.id !== enquiryId));
}

export function getDemoSavedMap(key: "destinations" | "tours"): Record<string, string[]> {
  return readJson<Record<string, string[]>>(
    key === "destinations" ? KEYS.savedDestinations : KEYS.savedTours,
    { "demo-customer-001": key === "destinations" ? ["dest-bali"] : ["tour-bali-1"] }
  );
}

export function setDemoSavedMap(
  key: "destinations" | "tours",
  map: Record<string, string[]>
): void {
  writeJson(
    key === "destinations" ? KEYS.savedDestinations : KEYS.savedTours,
    map
  );
}

export function generateEnquiryCode(): string {
  const d = new Date();
  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `SPL-${yy}${mm}${dd}-${rand}`;
}
