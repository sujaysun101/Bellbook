# Bellbook

Bellbook gives guests instant access to published property details. The staff inbox uses House Book citations, flags missing information and requires approval of drafts.

- **Live Demo:** https://hotel-concierge-ai.vercel.app
- **Stack:** Next.js 16 (App Router, React 19, TypeScript, Tailwind CSS v4) + Python grounding utilities (`tools/`) + PHP Laravel backend (`server/`)

## Routes

Set `BELLBOOK_HOTEL_NAME` and `BELLBOOK_FRONT_DESK_PHONE` (7–15 digits, including the country code for international calls) to enable the public `/guest` page with a direct call link. Publish guest-facing text using `BELLBOOK_LOCATION`, `BELLBOOK_CHECK_IN`, `BELLBOOK_CHECK_OUT`, `BELLBOOK_AMENITIES` and `BELLBOOK_PUBLIC_NOTES`. Restart after changing these values. Guest questions stay in the browser. Requests outside the published facts direct guests to contact staff and do not create inbox tickets.

| Route | Auth | Purpose |
| --- | --- | --- |
| `/` | Public | Boutique-hospitality landing page: hero, pain points, House Book → Draft → Approval workflow, transparent small-inn pricing, CTAs |
| `/sign-in` | Public | Email/password sign-in + one-click **Continue with Demo Innkeeper** button |
| `/sign-up` | Public | New innkeeper account registration |
| `/app` | Protected | **Front Desk Overview** — KPIs (Pending Drafts, Silent/Unanswered, House Book Sections, Auto-Send Locked ON), recent queue, coverage summary |
| `/app/house-book` | Protected | **House Book Manager** — Add, edit, delete, filter, and search structured sections with stable citation IDs (`[HB-01]`, `[HB-02]`, …) |
| `/app/inbox` | Protected | **Guest Concierge & Draft Approval Queue** — Grounded Q&A, inline citations, explicit **SILENT** guard, editable drafts, mandatory **Approve & Mark Sent** |
| `/app/settings` | Protected | **Property Profile & Escalation Rules** — Inn profile, quiet hours, escalation thresholds, account info, sign out |
| `/app/admin` | Protected (`admin` only) | **RBAC Admin Console** — Server-side guarded role matrix, staff approval policy status, and environment config presence checks. Non-admins receive an explicit `403 Access Denied` view with zero leaked data. |

## RBAC Roles

| Role | Level | Default Assignment | Permissions |
| --- | --- | --- | --- |
| `admin` | 3 | Env-seeded via `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | Full dashboard, House Book, draft approval, `/app/admin`, `/api/admin/overview` (cannot bypass draft approval) |
| `staff` | 2 | Newly registered innkeeper accounts | Dashboard, House Book, draft creation & mandatory approval (`403` on admin routes) |
| `viewer` | 1 | Demo Innkeeper account | Read-only / demo evaluation (`403` on admin routes) |

## API Endpoints

- `POST /api/auth/register` — Creates a `staff` account using Node `crypto.scryptSync` password hashing with random salt and issues a signed `HttpOnly; SameSite=Lax` session cookie.
- `POST /api/auth/login` — Verifies credentials via `crypto.timingSafeEqual` (or accepts `{ "demo": true }` for the `viewer` Demo Innkeeper) and issues the session cookie.
- `POST /api/auth/logout` — Clears the session cookie.
- `GET /api/auth/me` — Returns the authenticated session user including `role` (`"admin" | "staff" | "viewer"`) or `401`.
- `GET /api/admin/overview` — Protected by server-side `requireRole(req, "admin")`. Returns `401` when logged out, `403` for `staff`/`viewer`, and role/policy/config audit metadata (no secrets) for `admin`.
- `POST /api/concierge` — Deterministically matches guest questions against the provided House Book sections first. If ungrounded, returns `silent: true` immediately without calling an LLM. If grounded and `ANTHROPIC_API_KEY` is set, optionally polishes the warm draft using Claude strictly over the cited sections. Always returns `requiresStaffApproval: true`.

## Environment Variables

Copy `.env.example` to `.env.local` for local development.

| Variable | Required | Notes |
| --- | --- | --- |
| `AUTH_SECRET` | Recommended in production | HMAC-SHA256 signing secret for session cookies. Uses a safe development fallback locally; set a strong random value in production. |
| `ADMIN_EMAIL` | Optional | Email for the idempotent default `admin` account. When both `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set, the admin account is seeded at runtime with `role: "admin"`. |
| `ADMIN_PASSWORD` | Optional | Password for the default `admin` account (hashed via `scryptSync` at runtime; never hardcoded in source code or committed to git). |
| `ADMIN_NAME` | Optional | Display name for the default `admin` account (defaults to `Bellbook Admin`). |
| `ANTHROPIC_API_KEY` | Optional | When present, `/api/concierge` uses Claude to polish grounded drafts strictly from cited House Book sections. Without it, deterministic grounded drafts work out of the box. |

## Persistence Note

In this interactive web app demo, **House Book sections, Guest Inbox drafts, and Property Settings are persisted client-side in `localStorage` keyed by user ID**, and user authentication uses an in-memory store paired with stateless HMAC-SHA256 signed cookies so demo evaluation works immediately without requiring a database. For multi-staff, production database persistence and PMS/channel webhooks, see the PHP Laravel backend inside [`server/`](./server).

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Verification

```bash
npx tsc --noEmit
npm run lint
npm run build
python -m unittest discover -s tests -v
```
