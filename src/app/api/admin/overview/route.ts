import { NextRequest, NextResponse } from "next/server";
import {
  getAdminConfigStatus,
  getRoleCounts,
  sanitizeSessionUser,
} from "@/lib/auth";
import { requireRole, ROLE_MATRIX } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const guard = requireRole(req, "admin");
  if (!guard.ok) {
    return guard.response;
  }

  return NextResponse.json({
    role: guard.session.role,
    user: sanitizeSessionUser(guard.session),
    policy: {
      autoSendLocked: true,
      mandatoryStaffApproval: true,
      silenceGuardEnabled: true,
      groundingMode: "house-book-deterministic-first",
    },
    roles: ROLE_MATRIX,
    accounts: getRoleCounts(),
    config: getAdminConfigStatus(),
    generatedAt: new Date().toISOString(),
  });
}
