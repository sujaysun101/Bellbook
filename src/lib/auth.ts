import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  getAuthSecret,
  normalizeRole,
  SESSION_COOKIE_NAME,
  type SessionPayload,
  type UserRole,
} from "./auth-edge";

export { SESSION_COOKIE_NAME };
export type { SessionPayload, UserRole };

export interface StoredUser {
  id: string;
  email: string;
  name: string;
  innName: string;
  role: UserRole;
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
const ENV_ADMIN_USER_ID = "user-env-admin";

interface GlobalAuthState {
  __bellbookUsers?: Map<string, StoredUser>;
  __bellbookAdminFingerprint?: string;
}

function getAuthState(): GlobalAuthState {
  return globalThis as unknown as GlobalAuthState;
}

function getUserStore(): Map<string, StoredUser> {
  const state = getAuthState();
  if (!state.__bellbookUsers) {
    const map = new Map<string, StoredUser>();
    map.set(DEMO_USER_EMAIL, {
      id: "user-demo-innkeeper",
      email: DEMO_USER_EMAIL,
      name: "Demo Innkeeper",
      innName: "Cedar & Salt Inn",
      role: "viewer",
      passwordHash: hashPassword(DEMO_USER_PASSWORD),
      createdAt: "2026-12-27T00:00:00.000Z",
    });
    state.__bellbookUsers = map;
  }
  ensureAdminUser(state.__bellbookUsers);
  return state.__bellbookUsers;
}

/**
 * Idempotently seeds the default admin account solely from environment variables.
 * Never hardcodes a plaintext admin password in source code.
 */
export function ensureAdminUser(store?: Map<string, StoredUser>): StoredUser | null {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  const name = (process.env.ADMIN_NAME || "").trim() || "Bellbook Admin";

  if (!email || !password) {
    return null;
  }

  const state = getAuthState();
  const targetStore = store ?? state.__bellbookUsers ?? getUserStore();
  const fingerprint = crypto
    .createHash("sha256")
    .update(`${email}\0${password}\0${name}`)
    .digest("hex");

  const existing = targetStore.get(email);
  if (
    existing &&
    existing.id === ENV_ADMIN_USER_ID &&
    existing.role === "admin" &&
    state.__bellbookAdminFingerprint === fingerprint
  ) {
    return existing;
  }

  // Remove stale env-admin entry if ADMIN_EMAIL changed.
  for (const [key, user] of targetStore.entries()) {
    if (user.id === ENV_ADMIN_USER_ID && key !== email) {
      targetStore.delete(key);
    }
  }

  const adminUser: StoredUser = {
    id: ENV_ADMIN_USER_ID,
    email,
    name,
    innName: "Cedar & Salt Inn",
    role: "admin",
    passwordHash: hashPassword(password),
    createdAt: existing?.createdAt || new Date().toISOString(),
  };
  targetStore.set(email, adminUser);
  state.__bellbookAdminFingerprint = fingerprint;
  return adminUser;
}

export function getAdminConfigStatus() {
  return {
    adminEmailConfigured: Boolean((process.env.ADMIN_EMAIL || "").trim()),
    adminPasswordConfigured: Boolean(process.env.ADMIN_PASSWORD),
    adminNameConfigured: Boolean((process.env.ADMIN_NAME || "").trim()),
    authSecretConfigured: Boolean((process.env.AUTH_SECRET || "").trim()),
    anthropicApiKeyConfigured: Boolean((process.env.ANTHROPIC_API_KEY || "").trim()),
  };
}

export function getRoleCounts(): {
  total: number;
  byRole: Record<UserRole, number>;
} {
  const store = getUserStore();
  const byRole: Record<UserRole, number> = {
    admin: 0,
    staff: 0,
    viewer: 0,
  };
  for (const user of store.values()) {
    byRole[user.role] += 1;
  }
  return {
    total: store.size,
    byRole,
  };
}

export function findUserByEmail(email: string): StoredUser | undefined {
  return getUserStore().get(email.trim().toLowerCase());
}

export function createUser(input: {
  email: string;
  name: string;
  innName: string;
  password: string;
  role?: UserRole;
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
    role: input.role ?? "staff",
    passwordHash: hashPassword(input.password),
    createdAt: new Date().toISOString(),
  };
  store.set(normalizedEmail, user);
  return { user };
}

export function getDemoUser(): StoredUser {
  const store = getUserStore();
  const existing = store.get(DEMO_USER_EMAIL);
  if (existing) return existing;
  const demo: StoredUser = {
    id: "user-demo-innkeeper",
    email: DEMO_USER_EMAIL,
    name: "Demo Innkeeper",
    innName: "Cedar & Salt Inn",
    role: "viewer",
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

export function signSessionToken(
  user: Pick<StoredUser, "id" | "email" | "name" | "innName" | "role">,
): string {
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

export function verifySessionToken(
  token: string | undefined | null,
): SessionPayload | null {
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

    const role = normalizeRole(payload.role);
    if (!role) return null;

    return {
      id: payload.id,
      email: payload.email,
      name: payload.name,
      innName: payload.innName || "Cedar & Salt Inn",
      role,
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
