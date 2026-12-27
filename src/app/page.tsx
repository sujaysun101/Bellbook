import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { configuredProperty } from "@/lib/property";

export const dynamic = "force-dynamic";
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircleIcon,
  ClockIcon,
  LockIcon,
  MessageSquareIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "@/lib/icons";

const PAIN_POINTS = [
  {
    icon: AlertTriangleIcon,
    title: "No hallucinated policies or comps",
    description:
      "Generic chatbots invent late check-out guarantees, refund promises, or closed dinner spots. Bellbook answers strictly from your House Book and refuses to guess.",
  },
  {
    icon: MessageSquareIcon,
    title: "Beyond a glorified FAQ bot",
    description:
      "When a question falls outside your property notes, Bellbook never pretends a request succeeded. It flags SILENT explicitly so your desk steps in with real nuance.",
  },
  {
    icon: ClockIcon,
    title: "End after-hours escalation fatigue",
    description:
      "Stop waking up for routine check-in or breakfast questions while keeping true emergencies (lockouts, heat, leaks) routed straight to your on-call line.",
  },
  {
    icon: LockIcon,
    title: "Zero fragile PMS lock-in",
    description:
      "Small inns rarely have enterprise IT teams or open PMS APIs. Start with structured House Book sections and keep every message behind human review.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Human-in-the-loop warmth",
    description:
      "Staff can edit and approve each House Book draft. Guests can check published facts instantly.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Curate your House Book",
    description:
      "Organize policies, check-in hours, pet fees, breakfast notes, local dining recs, and emergency contacts into cited sections like [HB-01].",
    icon: BookOpenIcon,
  },
  {
    step: "02",
    title: "Generate grounded drafts",
    description:
      "Guest questions match against your House Book with inline citations. If nothing matches, Bellbook stays silent instead of fabricating an answer.",
    icon: SparklesIcon,
  },
  {
    step: "03",
    title: "Approve at the front desk",
    description:
      "Staff reviews each inbox draft, adjusts the tone and clicks Approve & Mark Sent.",
    icon: CheckCircleIcon,
  },
];

const PRICING = [
  {
    name: "Starter Inn",
    price: "$0",
    cadence: "Free pilot",
    rooms: "Up to 8 rooms",
    highlight: false,
    features: [
      "Structured House Book with citation IDs",
      "Strict Silence Guard on ungrounded questions",
      "Staff Draft Approval Queue (Auto-send locked ON)",
      "Demo & single innkeeper login",
    ],
  },
  {
    name: "Boutique Inn",
    price: "$49",
    cadence: "/ month",
    rooms: "9–25 rooms",
    highlight: true,
    features: [
      "Everything in Starter Inn",
      "Optional Claude drafting over cited sections",
      "Quiet-hours escalation preferences",
      "Up to 5 front-desk staff seats",
    ],
  },
  {
    name: "Inn Collection",
    price: "$129",
    cadence: "/ month",
    rooms: "26+ rooms or multi-property",
    highlight: false,
    features: [
      "Separate House Books per property",
      "Shared local recommendation libraries",
      "PHP Laravel backend integration support",
      "Priority onboarding for lean teams",
    ],
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-stone-800/80 bg-stone-950/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <BrandMark href="/" />
          <nav className="hidden md:flex items-center gap-7 text-sm text-stone-400">
            <a href="#pain-points" className="hover:text-stone-100 transition-colors">
              Why Bellbook
            </a>
            <a href="#how-it-works" className="hover:text-stone-100 transition-colors">
              How it works
            </a>
            <a href="#pricing" className="hover:text-stone-100 transition-colors">
              Pricing
            </a>
          </nav>
          <div className="flex items-center gap-2.5">
            {configuredProperty() && <Link href="/guest" className="text-sm text-amber-300">Guest info</Link>}
            <Link
              href="/sign-in"
              className="px-3.5 py-2 rounded-lg text-sm font-medium text-stone-300 hover:text-stone-100 hover:bg-stone-900 transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-amber-500 text-stone-950 hover:bg-amber-400 transition-colors shadow-sm shadow-amber-900/30"
            >
              Start free
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-stone-800/70">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full bg-amber-500/10 blur-3xl"
          />
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-900 border border-amber-500/30 text-amber-400 text-xs font-medium">
                <ShieldCheckIcon width={14} height={14} />
                <span>Built for independent inns, B&amp;Bs &amp; boutique hotels (5–30 rooms)</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight text-stone-50 leading-[1.08]">
                Hallucination-proof guest concierge for small inns.
              </h1>

              <p className="text-base sm:text-lg text-stone-400 max-w-xl leading-relaxed">
                Bellbook answers strictly from your property&apos;s own House Book with
                inline citations, flags silence when it does not know, and requires staff
                approval for every inbox draft.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/sign-up"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold bg-amber-500 text-stone-950 hover:bg-amber-400 transition-colors"
                >
                  <span>Start free</span>
                  <ArrowRightIcon width={16} height={16} />
                </Link>
                <Link
                  href="/sign-in?demo=1"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-medium bg-stone-900 border border-stone-700 text-stone-100 hover:border-amber-500/50 hover:bg-stone-800 transition-colors"
                >
                  <span>Open demo desk</span>
                </Link>
                <Link
                  href="/sign-in"
                  className="inline-flex items-center px-3 py-3 text-sm font-medium text-stone-400 hover:text-amber-400 transition-colors"
                >
                  Sign in
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs text-stone-400">
                <span className="inline-flex items-center gap-1.5">
                  <LockIcon width={13} height={13} className="text-emerald-400" />
                  Auto-send locked ON by default
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BookOpenIcon width={13} height={13} className="text-amber-400" />
                  Every claim cited to [HB-XX]
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <AlertTriangleIcon width={13} height={13} className="text-amber-500" />
                  Explicit silence guard
                </span>
              </div>
            </div>

            {/* Live Workflow Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-stone-800 bg-stone-900/95 shadow-2xl shadow-black/50 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-stone-800 bg-stone-950/60">
                  <span className="text-xs font-medium text-stone-300">
                    Cedar &amp; Salt Inn — Draft Queue
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                    <LockIcon width={11} height={11} />
                    Draft Only
                  </span>
                </div>

                <div className="p-4 space-y-3.5">
                  {/* Grounded draft preview */}
                  <div className="rounded-xl bg-stone-950/80 border border-stone-800 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] text-stone-400">
                      <span className="font-medium text-stone-200">Hannah • Room 3</span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/25">
                        Grounded Draft
                      </span>
                    </div>
                    <p className="text-xs text-stone-400 italic">
                      &ldquo;Can we bring our 28 lb dog and is there a fee?&rdquo;
                    </p>
                    <p className="text-xs text-stone-200 leading-relaxed">
                      Well-behaved dogs up to 40 lbs are welcome in Garden Rooms 1–4 with a
                      $45 per-stay cleaning fee.{" "}
                      <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        [HB-03]
                      </span>
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-stone-500">
                        Cited: Dog &amp; Pet Policy
                      </span>
                      <span className="text-[11px] font-medium text-amber-400">
                        Approve &amp; Send →
                      </span>
                    </div>
                  </div>

                  {/* Silent guard preview */}
                  <div className="rounded-xl bg-stone-950/80 border border-amber-500/30 p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-medium text-stone-200">David • Room 9</span>
                      <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 font-medium">
                        SILENT — Not in House Book
                      </span>
                    </div>
                    <p className="text-xs text-stone-400 italic">
                      &ldquo;Is there a Tesla EV charger on-site?&rdquo;
                    </p>
                    <p className="text-xs text-stone-300">
                      Bellbook stayed silent instead of guessing. Add a House Book note or
                      reply manually from the desk.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Pain Points Solved */}
        <section id="pain-points" className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
          <div className="max-w-2xl space-y-3 mb-12">
            <p className="text-xs uppercase tracking-[0.2em] text-amber-500 font-semibold">
              Built from real innkeeper complaints
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-stone-50">
              Why generic AI concierges fail small properties
            </h2>
            <p className="text-stone-400 text-sm sm:text-base leading-relaxed">
              Independent inns cannot afford an invented refund promise or a cold script.
              Bellbook designs every workflow around trust and control.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PAIN_POINTS.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-xl border border-stone-800 bg-stone-900/60 p-6 hover:border-stone-700 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-4">
                  <Icon width={19} height={19} />
                </div>
                <h3 className="font-serif text-xl text-stone-100 mb-2">{title}</h3>
                <p className="text-sm text-stone-400 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-y border-stone-800/70 bg-stone-900/40"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
            <div className="max-w-2xl space-y-3 mb-12">
              <p className="text-xs uppercase tracking-[0.2em] text-amber-500 font-semibold">
                How it works
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-stone-50">
                House Book → Grounded Draft → Staff Approval
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {STEPS.map(({ step, title, description, icon: Icon }) => (
                <div
                  key={step}
                  className="rounded-xl border border-stone-800 bg-stone-950/70 p-6 flex flex-col"
                >
                  <div className="flex items-center justify-between mb-5">
                    <span className="font-mono text-xs text-amber-400 bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 rounded-md">
                      STEP {step}
                    </span>
                    <Icon width={20} height={20} className="text-stone-400" />
                  </div>
                  <h3 className="font-serif text-2xl text-stone-100 mb-2">{title}</h3>
                  <p className="text-sm text-stone-400 leading-relaxed">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
          <div className="max-w-2xl space-y-3 mb-12">
            <p className="text-xs uppercase tracking-[0.2em] text-amber-500 font-semibold">
              Transparent small-inn pricing
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-stone-50">
              Priced for lean properties, not hotel chains
            </h2>
            <p className="text-stone-400 text-sm sm:text-base">
              Start free with your House Book and draft review desk. Upgrade only when your
              team is ready for multi-seat workflows.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {PRICING.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl p-6 flex flex-col border ${
                  plan.highlight
                    ? "bg-stone-900 border-amber-500/50 shadow-lg shadow-amber-950/30"
                    : "bg-stone-900/50 border-stone-800"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-serif text-2xl text-stone-100">{plan.name}</h3>
                  {plan.highlight && (
                    <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
                      Most popular
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone-400 mb-5">{plan.rooms}</p>
                <div className="flex items-baseline gap-1.5 mb-6">
                  <span className="font-serif text-4xl text-stone-50">{plan.price}</span>
                  <span className="text-sm text-stone-400">{plan.cadence}</span>
                </div>
                <ul className="space-y-2.5 mb-8 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm text-stone-300">
                      <CheckCircleIcon
                        width={16}
                        height={16}
                        className="text-amber-500 shrink-0 mt-0.5"
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/sign-up"
                  className={`w-full text-center py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                    plan.highlight
                      ? "bg-amber-500 text-stone-950 hover:bg-amber-400"
                      : "bg-stone-800 text-stone-100 hover:bg-stone-700"
                  }`}
                >
                  {plan.price === "$0" ? "Start free" : "Request pilot access"}
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="border-t border-stone-800/70 bg-stone-900/50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center space-y-6">
            <h2 className="font-serif text-3xl sm:text-4xl text-stone-50">
              See your House Book in action in under a minute.
            </h2>
            <p className="text-stone-400 text-sm sm:text-base max-w-xl mx-auto">
              Open the demo innkeeper desk to test citations, trigger the Silence Guard,
              and approve a grounded guest draft.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/sign-in?demo=1"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold bg-amber-500 text-stone-950 hover:bg-amber-400 transition-colors"
              >
                <span>Open demo desk</span>
                <ArrowRightIcon width={16} height={16} />
              </Link>
              <Link
                href="/sign-up"
                className="inline-flex items-center px-5 py-3 rounded-lg text-sm font-medium border border-stone-700 text-stone-200 hover:bg-stone-800 transition-colors"
              >
                Create inn account
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-800/80 py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>Bellbook — Hallucination-proof guest concierge for small inns.</p>
          <p>Demo persistence uses localStorage; production PHP Laravel backend lives in /server.</p>
        </div>
      </footer>
    </div>
  );
}
