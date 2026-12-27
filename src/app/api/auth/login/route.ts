import { NextRequest, NextResponse } from "next/server";
import {
  attachSessionCookie,
  findUserByEmail,
  getDemoUser,
  sanitizeSessionUser,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  let body: { email?: string; password?: string; demo?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (body.demo === true) {
    const demoUser = getDemoUser();
    const token = signSessionToken(demoUser);
    const res = NextResponse.json({
      user: sanitizeSessionUser({
        id: demoUser.id,
        email: demoUser.email,
        name: demoUser.name,
        innName: demoUser.innName,
        role: demoUser.role,
        exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
      }),
    });
    attachSessionCookie(res, token);
    return res;
  }

  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  const user = findUserByEmail(email);
  if (!user?.passwordHash || !verifyPassword(password, user.passwordHash)) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const token = signSessionToken(user);
  const res = NextResponse.json({
    user: sanitizeSessionUser({
      id: user.id,
      email: user.email,
      name: user.name,
      innName: user.innName,
      role: user.role,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    }),
  });
  attachSessionCookie(res, token);
  return res;
}
