export type HouseBookCategory =
  | "check-in-out"
  | "pets"
  | "breakfast"
  | "policies"
  | "local-recs"
  | "emergency";

export const CATEGORY_LABELS: Record<HouseBookCategory, string> = {
  "check-in-out": "Check-in / Out",
  pets: "Pets",
  breakfast: "Breakfast",
  policies: "Policies",
  "local-recs": "Local Recs",
  emergency: "Emergency",
};

export interface HouseBookSection {
  id: string;
  category: HouseBookCategory;
  title: string;
  body: string;
  updatedAt: string;
}

export interface Citation {
  id: string;
  title: string;
  category: HouseBookCategory;
  updatedAt: string;
}

export interface HouseBookAnswer {
  answer: string | null;
  draftReply: string;
  citations: Citation[];
  grounded: boolean;
  silent: boolean;
  requiresStaffApproval: true;
  reason: "matched_house_book" | "house_book_silent";
  usedLlm?: boolean;
}

export type ThreadStatus = "draft" | "silent" | "approved";

export interface GuestThread {
  id: string;
  guestName: string;
  room: string;
  channel: "SMS" | "Email" | "WhatsApp" | "Web";
  question: string;
  receivedAt: string;
  status: ThreadStatus;
  draftReply: string;
  citations: Citation[];
  grounded: boolean;
  silent: boolean;
  approvedAt?: string;
  approvedBy?: string;
  urgent?: boolean;
}

export interface PropertyProfile {
  innName: string;
  location: string;
  roomCount: string;
  checkInTime: string;
  checkOutTime: string;
  quietHoursStart: string;
  quietHoursEnd: string;
  escalationMode: "urgent-only" | "all-silent" | "manual-only";
  afterHoursPhone: string;
}

const STOP_WORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "what", "when", "where",
  "who", "how", "can", "could", "do", "does", "did", "we", "i", "my",
  "our", "your", "for", "of", "to", "in", "on", "at", "with", "and", "or",
  "you", "have", "has", "if", "it", "be", "me", "us", "this", "that", "there",
  "time", "get", "will", "would", "please", "thanks", "hi", "hello", "any",
]);

function tokenize(text: string): Set<string> {
  const matches = text.toLowerCase().match(/[a-z0-9]+/g) || [];
  const tokens = new Set<string>();
  for (const tok of matches) {
    if (tok.length > 1 && !STOP_WORDS.has(tok)) {
      tokens.add(tok);
    }
  }
  return tokens;
}

export function answerFromHouseBook(
  question: string,
  sections: HouseBookSection[],
  minOverlap = 1,
): HouseBookAnswer {
  const qTokens = tokenize(question || "");
  if (qTokens.size === 0 || sections.length === 0) {
    return {
      answer: null,
      draftReply:
        "This question is not covered in your House Book. Bellbook has stayed silent so no policy or promise is invented. Please write a reply manually or add a section to your House Book.",
      citations: [],
      grounded: false,
      silent: true,
      requiresStaffApproval: true,
      reason: "house_book_silent",
    };
  }

  const scored: { score: number; section: HouseBookSection }[] = [];
  for (const section of sections) {
    const secTokens = tokenize(`${section.title} ${section.body} ${section.category.replace("-", " ")}`);
    let overlap = 0;
    for (const tok of qTokens) {
      if (secTokens.has(tok)) overlap += 1;
    }
    if (overlap >= minOverlap) {
      scored.push({ score: overlap, section });
    }
  }

  if (scored.length === 0) {
    return {
      answer: null,
      draftReply:
        "This question is not covered in your House Book. Bellbook has stayed silent so no policy or promise is invented. Please write a reply manually or add a section to your House Book.",
      citations: [],
      grounded: false,
      silent: true,
      requiresStaffApproval: true,
      reason: "house_book_silent",
    };
  }

  scored.sort((a, b) => b.score - a.score || a.section.id.localeCompare(b.section.id));
  const bestScore = scored[0].score;
  const matches = scored.filter((item) => item.score === bestScore).map((item) => item.section);

  const citations: Citation[] = matches.map((sec) => ({
    id: sec.id,
    title: sec.title,
    category: sec.category,
    updatedAt: sec.updatedAt,
  }));

  const answerText = matches.map((sec) => `${sec.title}: ${sec.body}`).join(" ");
  const draftLines = matches.map((sec) => `${sec.body} [${sec.id}]`);
  const draftReply = `Warm greetings! Here is what our House Book notes: ${draftLines.join(" ")} Please let the front desk know if we can help with anything else.`;

  return {
    answer: answerText,
    draftReply,
    citations,
    grounded: true,
    silent: false,
    requiresStaffApproval: true,
    reason: "matched_house_book",
  };
}

export function nextSectionId(sections: HouseBookSection[]): string {
  let maxNum = 0;
  for (const s of sections) {
    const m = s.id.match(/HB-(\d+)/i);
    if (m) {
      const n = parseInt(m[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `HB-${String(maxNum + 1).padStart(2, "0")}`;
}

export const DEFAULT_PROPERTY_PROFILE: PropertyProfile = {
  innName: "Cedar & Salt Inn",
  location: "Camden, Maine",
  roomCount: "14 rooms",
  checkInTime: "3:00 PM",
  checkOutTime: "11:00 AM",
  quietHoursStart: "10:00 PM",
  quietHoursEnd: "7:00 AM",
  escalationMode: "urgent-only",
  afterHoursPhone: "(207) 555-0194",
};

export const DEFAULT_HOUSE_BOOK_SECTIONS: HouseBookSection[] = [
  {
    id: "HB-01",
    category: "check-in-out",
    title: "Check-in & Check-out Hours",
    body: "Standard check-in begins at 3:00 PM and check-out is at 11:00 AM. Self check-in lockbox codes are texted after 2:00 PM for late arrivals after 8:00 PM.",
    updatedAt: "2026-12-20",
  },
  {
    id: "HB-02",
    category: "check-in-out",
    title: "Late Check-out Requests",
    body: "Late check-out until 12:30 PM is complimentary when available, subject to housekeeping schedule. Please confirm with the front desk by 9:00 AM on departure day. No automatic guarantees are offered.",
    updatedAt: "2026-12-18",
  },
  {
    id: "HB-03",
    category: "pets",
    title: "Dog & Pet Policy",
    body: "Well-behaved dogs up to 40 lbs are welcome in Garden Rooms 1–4 with a $45 per-stay cleaning fee. Dogs must be on a leash in common areas and cannot be left unattended in guest rooms.",
    updatedAt: "2026-12-12",
  },
  {
    id: "HB-04",
    category: "breakfast",
    title: "Morning Breakfast Service",
    body: "Complimentary hot breakfast is served daily in the Sunroom from 7:30 AM to 9:30 AM. Gluten-free and plant-based options are available if requested at the front desk by 7:00 PM the evening before.",
    updatedAt: "2026-12-22",
  },
  {
    id: "HB-05",
    category: "policies",
    title: "Cancellation & Refund Policy",
    body: "Direct bookings may be canceled free of charge up to 7 days prior to arrival. Cancellations within 7 days forfeit the first night deposit. Refunds or exceptions require manager review.",
    updatedAt: "2026-12-10",
  },
  {
    id: "HB-06",
    category: "local-recs",
    title: "Walkable Dinner Recommendations",
    body: "For seafood, try Harbor House Tavern (4-minute walk, closed Tuesdays). For wood-fired pizza and natural wine, we love Alder & Grain (6-minute walk, opens 5:00 PM). Reservations recommended on weekends.",
    updatedAt: "2026-12-19",
  },
  {
    id: "HB-07",
    category: "emergency",
    title: "After-Hours Emergencies & Lockouts",
    body: "For medical emergencies dial 911 immediately. For urgent property issues (water leaks, heat failure, or lockouts), call the innkeeper on-call line at (207) 555-0194.",
    updatedAt: "2026-12-15",
  },
];

export const DEFAULT_GUEST_THREADS: GuestThread[] = [
  {
    id: "thr-101",
    guestName: "Hannah Lindholm",
    room: "Room 3 (Garden)",
    channel: "SMS",
    question: "Hi! Can we bring our 28 lb golden doodle, and is there a pet fee?",
    receivedAt: "12 min ago",
    status: "draft",
    draftReply:
      "Warm greetings! Here is what our House Book notes: Well-behaved dogs up to 40 lbs are welcome in Garden Rooms 1–4 with a $45 per-stay cleaning fee. Dogs must be on a leash in common areas and cannot be left unattended in guest rooms. [HB-03] Please let the front desk know if we can help with anything else.",
    citations: [
      {
        id: "HB-03",
        title: "Dog & Pet Policy",
        category: "pets",
        updatedAt: "2026-12-12",
      },
    ],
    grounded: true,
    silent: false,
  },
  {
    id: "thr-102",
    guestName: "David Okafor",
    room: "Room 9 (Harbor)",
    channel: "WhatsApp",
    question: "Is there an EV charger on-site for a Tesla Model Y?",
    receivedAt: "28 min ago",
    status: "silent",
    draftReply:
      "This question is not covered in your House Book. Bellbook has stayed silent so no policy or promise is invented. Please write a reply manually or add a section to your House Book.",
    citations: [],
    grounded: false,
    silent: true,
    urgent: false,
  },
  {
    id: "thr-103",
    guestName: "Claire & Tom Reyes",
    room: "Room 6 (Porch)",
    channel: "Email",
    question: "What time is breakfast served, and do you have gluten-free options?",
    receivedAt: "1 hr ago",
    status: "draft",
    draftReply:
      "Warm greetings! Here is what our House Book notes: Complimentary hot breakfast is served daily in the Sunroom from 7:30 AM to 9:30 AM. Gluten-free and plant-based options are available if requested at the front desk by 7:00 PM the evening before. [HB-04] Please let the front desk know if we can help with anything else.",
    citations: [
      {
        id: "HB-04",
        title: "Morning Breakfast Service",
        category: "breakfast",
        updatedAt: "2026-12-22",
      },
    ],
    grounded: true,
    silent: false,
  },
  {
    id: "thr-104",
    guestName: "Mei-Ling Chen",
    room: "Room 11 (Attic Suite)",
    channel: "Web",
    question: "What restaurants do you recommend for dinner within walking distance?",
    receivedAt: "2 hrs ago",
    status: "approved",
    draftReply:
      "Warm greetings! Here is what our House Book notes: For seafood, try Harbor House Tavern (4-minute walk, closed Tuesdays). For wood-fired pizza and natural wine, we love Alder & Grain (6-minute walk, opens 5:00 PM). Reservations recommended on weekends. [HB-06] Please let the front desk know if we can help with anything else.",
    citations: [
      {
        id: "HB-06",
        title: "Walkable Dinner Recommendations",
        category: "local-recs",
        updatedAt: "2026-12-19",
      },
    ],
    grounded: true,
    silent: false,
    approvedAt: "Today, 1:42 PM",
    approvedBy: "Demo Innkeeper",
  },
];
