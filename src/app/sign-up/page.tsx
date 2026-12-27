"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandMark } from "@/components/brand-mark";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowRightIcon, LockIcon } from "@/lib/icons";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [innName, setInnName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, innName, email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to create account.");
        return;
      }
      router.push("/app");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col">
      <header className="px-6 py-5 border-b border-stone-800/80">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <BrandMark href="/" />
          <Link
            href="/sign-in"
            className="text-sm text-stone-400 hover:text-amber-400 transition-colors"
          >
            Sign in
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <h1 className="font-serif text-3xl sm:text-4xl text-stone-50">
              Start your House Book
            </h1>
            <p className="text-sm text-stone-400">
              Create your innkeeper account. Auto-send stays locked ON by default.
            </p>
          </div>

          <div className="rounded-2xl border border-stone-800 bg-stone-900/90 p-6 sm:p-7 space-y-5 shadow-xl shadow-black/40">
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-stone-300 text-xs">
                  Your name
                </Label>
                <Input
                  id="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Elena Morales"
                  className="bg-stone-950 border-stone-700 text-stone-100 placeholder:text-stone-600 focus-visible:border-amber-500"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="innName" className="text-stone-300 text-xs">
                  Property / Inn name
                </Label>
                <Input
                  id="innName"
                  required
                  value={innName}
                  onChange={(e) => setInnName(e.target.value)}
                  placeholder="Juniper Harbor Inn"
                  className="bg-stone-950 border-stone-700 text-stone-100 placeholder:text-stone-600 focus-visible:border-amber-500"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-stone-300 text-xs">
                  Work email
                </Label>
                <Input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="elena@juniperharbor.com"
                  className="bg-stone-950 border-stone-700 text-stone-100 placeholder:text-stone-600 focus-visible:border-amber-500"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-stone-300 text-xs">
                  Password (min. 8 characters)
                </Label>
                <Input
                  id="password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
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
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-amber-500 text-stone-950 font-semibold text-sm hover:bg-amber-400 transition-colors disabled:opacity-60 cursor-pointer"
              >
                <span>{submitting ? "Creating desk..." : "Create innkeeper account"}</span>
                <ArrowRightIcon width={15} height={15} />
              </button>
            </form>

            <div className="pt-2 border-t border-stone-800/80 flex items-center gap-2 text-[11px] text-stone-500">
              <LockIcon width={13} height={13} className="text-emerald-400 shrink-0" />
              <span>Your property data is stored locally per account in this demo app.</span>
            </div>
          </div>

          <p className="text-center text-sm text-stone-400">
            Already have an account?{" "}
            <Link href="/sign-in" className="text-amber-400 hover:text-amber-300 font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
