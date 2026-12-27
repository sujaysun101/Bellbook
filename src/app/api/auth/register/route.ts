import { NextRequest, NextResponse } from "next/server";
import {
  attachSessionCookie,
  createUser,
  sanitizeSessionUser,
  signSessionToken,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  let body: { name?: string; email?: string; password?: string; innName?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const name = (body.name || "").trim();
  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";
  const innName = (body.innName || "").trim() || "My Boutique Inn";

  if (!name || name.length < 2) {
    return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  }
  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters." },
      { status: 400 },
    );
  }

  const result = createUser({ name, email, innName, password });
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 409 });
  }

  const token = signSessionToken(result.user);
  const res = NextResponse.json(
    {
      user: sanitizeSessionUser({
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        innName: result.user.innName,
        role: result.user.role,
        exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
      }),
    },
    { status: 201 },
  );
  attachSessionCookie(res, token);
  return res;
}
