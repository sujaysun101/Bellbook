"use client";

import {
  DEFAULT_GUEST_THREADS,
  DEFAULT_HOUSE_BOOK_SECTIONS,
  DEFAULT_PROPERTY_PROFILE,
  type GuestThread,
  type HouseBookSection,
  type PropertyProfile,
} from "./house-book";

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function houseBookKey(userId: string) {
  return `bellbook:${userId}:house_book`;
}

export function inboxKey(userId: string) {
  return `bellbook:${userId}:inbox`;
}

export function profileKey(userId: string) {
  return `bellbook:${userId}:profile`;
}

export function loadHouseBook(userId: string): HouseBookSection[] {
  if (typeof window === "undefined") return DEFAULT_HOUSE_BOOK_SECTIONS;
  const raw = window.localStorage.getItem(houseBookKey(userId));
  if (!raw) {
    window.localStorage.setItem(houseBookKey(userId), JSON.stringify(DEFAULT_HOUSE_BOOK_SECTIONS));
    return DEFAULT_HOUSE_BOOK_SECTIONS;
  }
  return safeParse<HouseBookSection[]>(raw, DEFAULT_HOUSE_BOOK_SECTIONS);
}

export function saveHouseBook(userId: string, sections: HouseBookSection[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(houseBookKey(userId), JSON.stringify(sections));
}

export function loadInboxThreads(userId: string): GuestThread[] {
  if (typeof window === "undefined") return DEFAULT_GUEST_THREADS;
  const raw = window.localStorage.getItem(inboxKey(userId));
  if (!raw) {
    window.localStorage.setItem(inboxKey(userId), JSON.stringify(DEFAULT_GUEST_THREADS));
    return DEFAULT_GUEST_THREADS;
  }
  // Older versions put staff instructions in the editable guest reply.
  const legacyGuidance = "This question is not covered in your House Book. Bellbook has stayed silent so no policy or promise is invented. Please write a reply manually or add a section to your House Book.";
  return safeParse<GuestThread[]>(raw, DEFAULT_GUEST_THREADS).map(thread =>
    thread.silent && thread.status !== "approved" && thread.draftReply === legacyGuidance
      ? { ...thread, draftReply: "" }
      : thread
  );
}

export function saveInboxThreads(userId: string, threads: GuestThread[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(inboxKey(userId), JSON.stringify(threads));
}

export function loadPropertyProfile(userId: string, defaultInnName?: string): PropertyProfile {
  const fallback: PropertyProfile = defaultInnName
    ? { ...DEFAULT_PROPERTY_PROFILE, innName: defaultInnName }
    : DEFAULT_PROPERTY_PROFILE;
  if (typeof window === "undefined") return fallback;
  const raw = window.localStorage.getItem(profileKey(userId));
  if (!raw) {
    window.localStorage.setItem(profileKey(userId), JSON.stringify(fallback));
    return fallback;
  }
  return safeParse<PropertyProfile>(raw, fallback);
}

export function savePropertyProfile(userId: string, profile: PropertyProfile): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(profileKey(userId), JSON.stringify(profile));
}
