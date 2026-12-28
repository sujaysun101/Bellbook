import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest, type SessionPayload, type UserRole } from "./auth";

export type { UserRole };

export const ROLES: readonly UserRole[] = ["admin", "staff", "viewer"] as const;

export const ROLE_HIERARCHY: Record<UserRole, number> = {
  viewer: 1,
  staff: 2,
  admin: 3,
};

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Admin",
  staff: "Staff",
  viewer: "Viewer",
};

export interface RolePolicyEntry {
  role: UserRole;
  label: string;
  level: number;
  summary: string;
  permissions: {
    viewDashboard: boolean;
    draftConciergeReplies: boolean;
    approveGuestDrafts: boolean;
    manageHouseBook: boolean;
    accessAdminConsole: boolean;
    bypassDraftApproval: boolean;
  };
}

export const ROLE_MATRIX: readonly RolePolicyEntry[] = [
  {
    role: "admin",
    label: "Admin",
    level: ROLE_HIERARCHY.admin,
    summary: "Property owner with full audit, policy, and environment-check visibility.",
    permissions: {
      viewDashboard: true,
      draftConciergeReplies: true,
      approveGuestDrafts: true,
      manageHouseBook: true,
      accessAdminConsole: true,
      bypassDraftApproval: false,
    },
  },
  {
    role: "staff",
    label: "Staff",
    level: ROLE_HIERARCHY.staff,
    summary: "Front-desk innkeeper who manages House Book entries and approves guest drafts.",
    permissions: {
      viewDashboard: true,
      draftConciergeReplies: true,
      approveGuestDrafts: true,
      manageHouseBook: true,
      accessAdminConsole: false,
      bypassDraftApproval: false,
    },
  },
  {
    role: "viewer",
    label: "Viewer",
    level: ROLE_HIERARCHY.viewer,
    summary: "Read-only / demo evaluation role with zero access to admin audit routes.",
    permissions: {
      viewDashboard: true,
      draftConciergeReplies: true,
      approveGuestDrafts: false,
      manageHouseBook: false,
      accessAdminConsole: false,
      bypassDraftApproval: false,
    },
  },
] as const;

export function isValidRole(value: unknown): value is UserRole {
  return value === "admin" || value === "staff" || value === "viewer";
}

export function hasRole(
  userRole: UserRole | null | undefined,
  requiredRole: UserRole,
): boolean {
  if (!userRole || !isValidRole(userRole) || !isValidRole(requiredRole)) {
    return false;
  }
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
}

export function hasAnyRole(
  userRole: UserRole | null | undefined,
  allowedRoles: readonly UserRole[],
): boolean {
  if (!userRole || !isValidRole(userRole)) {
    return false;
  }
  return allowedRoles.includes(userRole);
}

export type RoleAccessResult =
  | { ok: true; status: 200; session: SessionPayload }
  | { ok: false; status: 401 | 403; error: string };

/**
 * Pure server-side role evaluation helper (returns 401 when unauthenticated,
 * 403 when authenticated without sufficient privilege, 200 when allowed).
 */
export function evaluateRoleAccess(
  session: SessionPayload | null | undefined,
  requiredRole: UserRole,
): RoleAccessResult {
  if (!session) {
    return {
      ok: false,
      status: 401,
      error: "Authentication required.",
    };
  }
  if (!hasRole(session.role, requiredRole)) {
    return {
      ok: false,
      status: 403,
      error: `Forbidden: ${requiredRole} role required.`,
    };
  }
  return {
    ok: true,
    status: 200,
    session,
  };
}

/**
 * Server-side API route guard returning either the authorized session or a
 * ready-to-return 401 / 403 NextResponse.
 */
export function requireRole(
  req: NextRequest,
  requiredRole: UserRole,
):
  | { ok: true; session: SessionPayload }
  | { ok: false; status: 401 | 403; response: NextResponse } {
  const session = getSessionFromRequest(req);
  const result = evaluateRoleAccess(session, requiredRole);
  if (!result.ok) {
    return {
      ok: false,
      status: result.status,
      response: NextResponse.json({ error: result.error }, { status: result.status }),
    };
  }
  return { ok: true, session: result.session };
}
