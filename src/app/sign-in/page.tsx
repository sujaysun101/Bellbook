"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { BrandMark } from "@/components/brand-mark";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowRightIcon, LockIcon, SparklesIcon } from "@/lib/icons";

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/app";

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [demoLoading, setDemoLoading] = React.useState(false);

  const safeNext = nextPath.startsWith("/app") ? nextPath : "/app";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to sign in.");
        return;
      }
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDemoLogin() {
    setError(null);
    setDemoLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demo: true }),
      });
      if (!res.ok) {
        setError("Could not start demo session.");
        return;
      }
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col">
      <header className="px-6 py-5 border-b border-stone-800/80">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <BrandMark href="/" />
          <Link
            href="/sign-up"
            className="text-sm text-stone-400 hover:text-amber-400 transition-colors"
          >
            Create account
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <h1 className="font-serif text-3xl sm:text-4xl text-stone-50">
              Sign in to your desk
            </h1>
            <p className="text-sm text-stone-400">
              Review grounded guest drafts and keep your House Book current.
            </p>
          </div>

          <div className="rounded-2xl border border-stone-800 bg-stone-900/90 p-6 sm:p-7 space-y-5 shadow-xl shadow-black/40">
            <button
              type="button"
              onClick={() => void handleDemoLogin()}
              disabled={demoLoading || submitting}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-amber-500 text-stone-950 font-semibold text-sm hover:bg-amber-400 transition-colors disabled:opacity-60 cursor-pointer"
            >
              <SparklesIcon width={16} height={16} />
              <span>{demoLoading ? "Opening demo desk..." : "Continue with Demo Innkeeper"}</span>
            </button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-stone-800" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-stone-900 px-3 text-stone-500">
                  or sign in with email
                </span>
              </div>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-stone-300 text-xs">
                  Email address
                </Label>
                <Input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="innkeeper@yourinn.com"
                  className="bg-stone-950 border-stone-700 text-stone-100 placeholder:text-stone-600 focus-visible:border-amber-500"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-stone-300 text-xs">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="bg-stone-950 border-stone-700 text-stone-100 placeholder:text-stone-600 focus-visible:border-amber-500"
                />
              </div>

              {error && (
                <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || demoLoading}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-stone-800 border border-stone-700 text-stone-100 font-medium text-sm hover:bg-stone-700 transition-colors disabled:opacity-60 cursor-pointer"
              >
                <span>{submitting ? "Signing in..." : "Sign in"}</span>
                <ArrowRightIcon width={15} height={15} />
              </button>
            </form>

            <div className="pt-2 border-t border-stone-800/80 flex items-center gap-2 text-[11px] text-stone-500">
              <LockIcon width={13} height={13} className="text-emerald-400 shrink-0" />
              <span>Sessions use scrypt password hashing and signed HttpOnly cookies.</span>
            </div>
          </div>

          <p className="text-center text-sm text-stone-400">
            New to Bellbook?{" "}
            <Link href="/sign-up" className="text-amber-400 hover:text-amber-300 font-medium">
              Start free
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

export default function SignInPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-stone-950 text-stone-400 flex items-center justify-center text-sm">
          Loading sign-in...
        </div>
      }
    >
      <SignInForm />
    </React.Suspense>
  );
}
