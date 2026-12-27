export const SESSION_COOKIE_NAME = "bellbook_session";

export interface SessionPayload {
  id: string;
  email: string;
  name: string;
  innName: string;
  role: "innkeeper" | "demo";
  exp: number;
}

const DEV_FALLBACK_SECRET = "bellbook-dev-secret-change-in-production-32chars";

export function getAuthSecret(): string {
  return process.env.AUTH_SECRET || DEV_FALLBACK_SECRET;
}

function base64UrlToUint8Array(input: string): Uint8Array {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  const b64 = padded + "=".repeat(padLen);
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function uint8ArrayToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Edge-compatible HMAC-SHA256 session verifier using Web Crypto API.
 * Used by Next.js middleware. Fails closed on any missing/invalid/expired token.
 */
export async function verifySessionTokenEdge(
  token: string | undefined | null,
): Promise<SessionPayload | null> {
  if (!token) return null;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0 || dotIdx === token.length - 1) return null;

  const payloadB64 = token.slice(0, dotIdx);
  const sigB64 = token.slice(dotIdx + 1);

  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(getAuthSecret()),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const sigBuf = await crypto.subtle.sign("HMAC", key, encoder.encode(payloadB64));
    const expectedSig = uint8ArrayToBase64Url(new Uint8Array(sigBuf));

    if (!timingSafeEqualStr(sigB64, expectedSig)) return null;

    const payloadJson = new TextDecoder().decode(base64UrlToUint8Array(payloadB64));
    const payload = JSON.parse(payloadJson) as Partial<SessionPayload>;

    if (
      !payload.id ||
      !payload.email ||
      !payload.name ||
      typeof payload.exp !== "number"
    ) {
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
