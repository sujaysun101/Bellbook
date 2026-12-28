import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  getAdminConfigStatus,
  getRoleCounts,
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from "@/lib/auth";
import { hasRole, ROLE_LABELS, ROLE_MATRIX } from "@/lib/rbac";
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  LockIcon,
  ShieldCheckIcon,
} from "@/lib/icons";

export const dynamic = "force-dynamic";

function StatusBadge({ configured }: { configured: boolean }) {
  return configured ? (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
      <CheckCircleIcon width={12} height={12} />
      Configured
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-stone-800 text-stone-400 border border-stone-700">
      Not set
    </span>
  );
}

export default async function AdminPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) {
    redirect("/sign-in?next=/app/admin");
  }

  // Strictly server-side RBAC check: never query or render admin data for non-admins.
  if (!hasRole(session.role, "admin")) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <div className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-8 space-y-5">
          <div className="flex items-center gap-3 text-rose-400">
            <AlertTriangleIcon width={24} height={24} />
            <p className="text-xs uppercase tracking-[0.2em] font-semibold">
              403 Access Denied
            </p>
          </div>
          <h1 className="font-serif text-3xl text-stone-50">
            Admin privileges required
          </h1>
          <p className="text-sm text-stone-300 leading-relaxed">
            Your account is signed in with the{" "}
            <span className="inline-flex items-center px-2 py-0.5 rounded bg-stone-800 border border-stone-700 text-amber-400 font-medium">
              {ROLE_LABELS[session.role]}
            </span>{" "}
            role, which does not have permission to view the Admin Console or
            audit metadata.
          </p>
          <p className="text-xs text-stone-400">
            No administrative configuration or account audit data has been loaded
            for this session.
          </p>
          <div className="pt-2">
            <Link
              href="/app"
              className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-semibold bg-amber-500 text-stone-950 hover:bg-amber-400 transition-colors"
            >
              Return to Front Desk
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const accounts = getRoleCounts();
  const config = getAdminConfigStatus();

  const configRows = [
    {
      name: "ADMIN_EMAIL",
      description: "Identifier for the idempotent env-seeded admin account.",
      configured: config.adminEmailConfigured,
    },
    {
      name: "ADMIN_PASSWORD",
      description: "Password hashed with scrypt at runtime (never stored in code).",
      configured: config.adminPasswordConfigured,
    },
    {
      name: "ADMIN_NAME",
      description: "Display name for the admin account (defaults to Bellbook Admin).",
      configured: config.adminNameConfigured,
    },
    {
      name: "AUTH_SECRET",
      description: "HMAC-SHA256 signing secret for HttpOnly session cookies.",
      configured: config.authSecretConfigured,
    },
    {
      name: "ANTHROPIC_API_KEY",
      description: "Optional Claude key for polishing grounded House Book drafts.",
      configured: config.anthropicApiKeyConfigured,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-amber-500 font-semibold">
            RBAC Admin Console
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-stone-50 mt-1">
            Access Control &amp; Policy Audit
          </h1>
          <p className="text-sm text-stone-400 mt-1">
            Server-side guarded administration view for{" "}
            <span className="text-stone-200">{session.name}</span>.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-semibold">
          <ShieldCheckIcon width={14} height={14} />
          Role: Admin
        </span>
      </div>

      {/* Account Role Summary */}
      <div className="grid sm:grid-cols-4 gap-4">
        <div className="rounded-xl border border-stone-800 bg-stone-900/80 p-5">
          <p className="text-xs text-stone-400">Total Accounts</p>
          <p className="font-serif text-3xl text-stone-50 mt-1">{accounts.total}</p>
        </div>
        <div className="rounded-xl border border-amber-500/25 bg-stone-900/80 p-5">
          <p className="text-xs text-amber-400">Admins</p>
          <p className="font-serif text-3xl text-stone-50 mt-1">
            {accounts.byRole.admin}
          </p>
        </div>
        <div className="rounded-xl border border-stone-800 bg-stone-900/80 p-5">
          <p className="text-xs text-stone-400">Staff</p>
          <p className="font-serif text-3xl text-stone-50 mt-1">
            {accounts.byRole.staff}
          </p>
        </div>
        <div className="rounded-xl border border-stone-800 bg-stone-900/80 p-5">
          <p className="text-xs text-stone-400">Viewers</p>
          <p className="font-serif text-3xl text-stone-50 mt-1">
            {accounts.byRole.viewer}
          </p>
        </div>
      </div>

      {/* Staff Approval Policy Status */}
      <section className="rounded-2xl border border-stone-800 bg-stone-900/80 p-6 space-y-4">
        <div className="flex items-center gap-2 text-emerald-400">
          <LockIcon width={18} height={18} />
          <h2 className="font-serif text-xl text-stone-100">
            Staff Approval &amp; Grounding Policy
          </h2>
        </div>
        <div className="grid sm:grid-cols-3 gap-4 text-sm">
          <div className="rounded-xl bg-stone-950/70 border border-stone-800 p-4">
            <p className="text-xs text-stone-400">Auto-Send Lock</p>
            <p className="font-semibold text-emerald-400 mt-1">Locked ON</p>
            <p className="text-xs text-stone-500 mt-1">
              No role—including admin—can bypass draft review.
            </p>
          </div>
          <div className="rounded-xl bg-stone-950/70 border border-stone-800 p-4">
            <p className="text-xs text-stone-400">Draft Approval</p>
            <p className="font-semibold text-emerald-400 mt-1">Mandatory</p>
            <p className="text-xs text-stone-500 mt-1">
              Every reply requires explicit staff or admin approval.
            </p>
          </div>
          <div className="rounded-xl bg-stone-950/70 border border-stone-800 p-4">
            <p className="text-xs text-stone-400">Silence Guard</p>
            <p className="font-semibold text-emerald-400 mt-1">Active</p>
            <p className="text-xs text-stone-500 mt-1">
              Ungrounded questions return SILENT without calling an LLM.
            </p>
          </div>
        </div>
      </section>

      {/* RBAC Role Matrix */}
      <section className="rounded-2xl border border-stone-800 bg-stone-900/80 p-6 space-y-4">
        <div>
          <h2 className="font-serif text-xl text-stone-100">RBAC Role Matrix</h2>
          <p className="text-xs text-stone-400 mt-0.5">
            Enforced server-side via <code className="text-stone-300">requireRole()</code> and{" "}
            <code className="text-stone-300">hasRole()</code>.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-stone-800 text-stone-400">
                <th className="py-2.5 pr-4 font-medium">Role</th>
                <th className="py-2.5 px-3 font-medium">Dashboard</th>
                <th className="py-2.5 px-3 font-medium">Drafts</th>
                <th className="py-2.5 px-3 font-medium">Approve</th>
                <th className="py-2.5 px-3 font-medium">House Book</th>
                <th className="py-2.5 px-3 font-medium">Admin Console</th>
                <th className="py-2.5 pl-3 font-medium">Bypass Approval</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800/70">
              {ROLE_MATRIX.map((entry) => (
                <tr key={entry.role} className="text-stone-200">
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-amber-400">
                      {entry.label}{" "}
                      <span className="text-[11px] font-normal text-stone-500">
                        (L{entry.level})
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-500 mt-0.5 max-w-xs">
                      {entry.summary}
                    </p>
                  </td>
                  <td className="py-3 px-3">
                    {entry.permissions.viewDashboard ? "Yes" : "No"}
                  </td>
                  <td className="py-3 px-3">
                    {entry.permissions.draftConciergeReplies ? "Yes" : "No"}
                  </td>
                  <td className="py-3 px-3">
                    {entry.permissions.approveGuestDrafts ? "Yes" : "No"}
                  </td>
                  <td className="py-3 px-3">
                    {entry.permissions.manageHouseBook ? "Yes" : "No"}
                  </td>
                  <td className="py-3 px-3">
                    {entry.permissions.accessAdminConsole ? (
                      <span className="text-emerald-400 font-medium">Yes</span>
                    ) : (
                      <span className="text-rose-400">403</span>
                    )}
                  </td>
                  <td className="py-3 pl-3">
                    <span className="text-stone-400">
                      {entry.permissions.bypassDraftApproval ? "Yes" : "Never"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Admin Config Check (booleans only, never secrets) */}
      <section className="rounded-2xl border border-stone-800 bg-stone-900/80 p-6 space-y-4">
        <div>
          <h2 className="font-serif text-xl text-stone-100">
            Environment Configuration Check
          </h2>
          <p className="text-xs text-stone-400 mt-0.5">
            Presence checks only—secret values are never read into UI or API responses.
          </p>
        </div>

        <div className="divide-y divide-stone-800/70">
          {configRows.map((row) => (
            <div
              key={row.name}
              className="py-3 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <p className="text-sm font-mono text-stone-100">{row.name}</p>
                <p className="text-xs text-stone-500 mt-0.5">{row.description}</p>
              </div>
              <StatusBadge configured={row.configured} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
