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

## API Endpoints

- `POST /api/auth/register` — Creates an account using Node `crypto.scryptSync` password hashing with random salt and issues a signed `HttpOnly; SameSite=Lax` session cookie.
- `POST /api/auth/login` — Verifies credentials via `crypto.timingSafeEqual` (or accepts `{ "demo": true }` for the Demo Innkeeper) and issues the session cookie.
- `POST /api/auth/logout` — Clears the session cookie.
- `GET /api/auth/me` — Returns the authenticated session user or `401`.
- `POST /api/concierge` — Deterministically matches guest questions against the provided House Book sections first. If ungrounded, returns `silent: true` immediately without calling an LLM. If grounded and `ANTHROPIC_API_KEY` is set, optionally polishes the warm draft using Claude strictly over the cited sections. Always returns `requiresStaffApproval: true`.

## Environment Variables

| Variable | Required | Notes |
| --- | --- | --- |
| `AUTH_SECRET` | Recommended in production | HMAC-SHA256 signing secret for session cookies. Uses a safe development fallback locally; set a strong random value in production. |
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
