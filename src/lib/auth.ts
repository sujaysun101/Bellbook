import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  getAuthSecret,
  SESSION_COOKIE_NAME,
  type SessionPayload,
} from "./auth-edge";

export { SESSION_COOKIE_NAME };
export type { SessionPayload };

export interface StoredUser {
  id: string;
  email: string;
  name: string;
  innName: string;
  role: "innkeeper" | "demo";
  passwordHash: string;
  createdAt: string;
}

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const keyBuf = Buffer.from(keyHex, "hex");
    if (derived.length !== keyBuf.length) return false;
    return crypto.timingSafeEqual(derived, keyBuf);
  } catch {
    return false;
  }
}

export const DEMO_USER_EMAIL = "demo@bellbook.inn";
export const DEMO_USER_PASSWORD = "bellbook-demo-innkeeper";

function getUserStore(): Map<string, StoredUser> {
  const g = globalThis as unknown as { __bellbookUsers?: Map<string, StoredUser> };
  if (!g.__bellbookUsers) {
    const map = new Map<string, StoredUser>();
    map.set(DEMO_USER_EMAIL, {
      id: "user-demo-innkeeper",
      email: DEMO_USER_EMAIL,
      name: "Demo Innkeeper",
      innName: "Cedar & Salt Inn",
      role: "demo",
      passwordHash: hashPassword(DEMO_USER_PASSWORD),
      createdAt: "2026-12-27T00:00:00.000Z",
    });
    g.__bellbookUsers = map;
  }
  return g.__bellbookUsers;
}

export function findUserByEmail(email: string): StoredUser | undefined {
  return getUserStore().get(email.trim().toLowerCase());
}

export function createUser(input: {
  email: string;
  name: string;
  innName: string;
  password: string;
}): { user: StoredUser } | { error: string } {
  const normalizedEmail = input.email.trim().toLowerCase();
  const store = getUserStore();
  if (store.has(normalizedEmail)) {
    return { error: "An account with this email already exists." };
  }
  const user: StoredUser = {
    id: `user-${crypto.randomBytes(8).toString("hex")}`,
    email: normalizedEmail,
    name: input.name.trim(),
    innName: input.innName.trim() || "My Boutique Inn",
    role: "innkeeper",
    passwordHash: hashPassword(input.password),
    createdAt: new Date().toISOString(),
  };
  store.set(normalizedEmail, user);
  return { user };
}

export function getDemoUser(): StoredUser {
  const existing = getUserStore().get(DEMO_USER_EMAIL);
  if (existing) return existing;
  // Should never happen because getUserStore seeds it.
  const store = getUserStore();
  const demo: StoredUser = {
    id: "user-demo-innkeeper",
    email: DEMO_USER_EMAIL,
    name: "Demo Innkeeper",
    innName: "Cedar & Salt Inn",
    role: "demo",
    passwordHash: hashPassword(DEMO_USER_PASSWORD),
    createdAt: "2026-12-27T00:00:00.000Z",
  };
  store.set(DEMO_USER_EMAIL, demo);
  return demo;
}

function toBase64Url(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

export function signSessionToken(user: Pick<StoredUser, "id" | "email" | "name" | "innName" | "role">): string {
  const payload: SessionPayload = {
    id: user.id,
    email: user.email,
    name: user.name,
    innName: user.innName,
    role: user.role,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const payloadB64 = toBase64Url(JSON.stringify(payload));
  const sig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(payloadB64)
    .digest();
  return `${payloadB64}.${toBase64Url(sig)}`;
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token) return null;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0 || dotIdx === token.length - 1) return null;

  const payloadB64 = token.slice(0, dotIdx);
  const sigB64 = token.slice(dotIdx + 1);

  try {
    const expectedSig = toBase64Url(
      crypto.createHmac("sha256", getAuthSecret()).update(payloadB64).digest(),
    );
    const sigBuf = Buffer.from(sigB64);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

    const padded = payloadB64.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - (padded.length % 4)) % 4;
    const decoded = Buffer.from(padded + "=".repeat(padLen), "base64").toString("utf8");
    const payload = JSON.parse(decoded) as Partial<SessionPayload>;

    if (!payload.id || !payload.email || !payload.name || typeof payload.exp !== "number") {
      return null;
    }
    if (Date.now() > payload.exp) return null;

    return {
      id: payload.id,
      email: payload.email,
      name: payload.name,
      innName: payload.innName || "Cedar & Salt Inn",
      role: payload.role === "demo" ? "demo" : "innkeeper",
      exp: payload.exp,
    };
  } catch {
    return null;
  }
}

export function getSessionFromRequest(req: NextRequest): SessionPayload | null {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function attachSessionCookie(res: NextResponse, token: string): void {
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
  });
}

export function sanitizeSessionUser(payload: SessionPayload) {
  return {
    id: payload.id,
    email: payload.email,
    name: payload.name,
    innName: payload.innName,
    role: payload.role,
  };
}
