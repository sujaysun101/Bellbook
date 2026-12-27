"use client";

import * as React from "react";
import { useAuth } from "@/components/auth-context";
import {
  DEFAULT_PROPERTY_PROFILE,
  type PropertyProfile,
} from "@/lib/house-book";
import { loadPropertyProfile, savePropertyProfile } from "@/lib/storage";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircleIcon, LockIcon, LogOutIcon, UserIcon } from "@/lib/icons";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const [profile, setProfile] = React.useState<PropertyProfile>(DEFAULT_PROPERTY_PROFILE);
  const [savedNotice, setSavedNotice] = React.useState(false);

  React.useEffect(() => {
    if (!user) return;
    const timer = window.setTimeout(() => {
      setProfile(loadPropertyProfile(user.id, user.innName));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [user]);

  function updateField<K extends keyof PropertyProfile>(
    key: K,
    value: PropertyProfile[K],
  ) {
    setProfile((prev) => ({ ...prev, [key]: value }));
    setSavedNotice(false);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    savePropertyProfile(user.id, profile);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  }

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-amber-500 font-semibold">
          Configuration
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl text-stone-50 mt-1">
          Property Profile &amp; Escalation Rules
        </h1>
        <p className="text-sm text-stone-400 mt-1">
          Configure your inn details and quiet-hours triage rules.
        </p>
      </div>

      {/* Property Profile Form */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-stone-800 bg-stone-900/80 p-6 space-y-6"
      >
        <div>
          <h2 className="font-serif text-xl text-stone-100">Inn Profile</h2>
          <p className="text-xs text-stone-400 mt-0.5">
            Displayed in your desk header and shared with optional draft polishing.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="innName" className="text-xs text-stone-300">
              Property / Inn Name
            </Label>
            <Input
              id="innName"
              value={profile.innName}
              onChange={(e) => updateField("innName", e.target.value)}
              className="bg-stone-950 border-stone-700 text-stone-100"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="location" className="text-xs text-stone-300">
              Location
            </Label>
            <Input
              id="location"
              value={profile.location}
              onChange={(e) => updateField("location", e.target.value)}
              className="bg-stone-950 border-stone-700 text-stone-100"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="roomCount" className="text-xs text-stone-300">
              Property Size
            </Label>
            <Input
              id="roomCount"
              value={profile.roomCount}
              onChange={(e) => updateField("roomCount", e.target.value)}
              className="bg-stone-950 border-stone-700 text-stone-100"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="afterHoursPhone" className="text-xs text-stone-300">
              On-call Emergency Line
            </Label>
            <Input
              id="afterHoursPhone"
              value={profile.afterHoursPhone}
              onChange={(e) => updateField("afterHoursPhone", e.target.value)}
              className="bg-stone-950 border-stone-700 text-stone-100"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="checkInTime" className="text-xs text-stone-300">
              Check-in Time
            </Label>
            <Input
              id="checkInTime"
              value={profile.checkInTime}
              onChange={(e) => updateField("checkInTime", e.target.value)}
              className="bg-stone-950 border-stone-700 text-stone-100"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="checkOutTime" className="text-xs text-stone-300">
              Check-out Time
            </Label>
            <Input
              id="checkOutTime"
              value={profile.checkOutTime}
              onChange={(e) => updateField("checkOutTime", e.target.value)}
              className="bg-stone-950 border-stone-700 text-stone-100"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-stone-800 space-y-4">
          <div>
            <h2 className="font-serif text-xl text-stone-100">
              After-Hours Escalation Rules
            </h2>
            <p className="text-xs text-stone-400 mt-0.5">
              Prevent escalation fatigue by deciding when Bellbook pings the on-call innkeeper.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="quietStart" className="text-xs text-stone-300">
                Quiet Hours Start
              </Label>
              <Input
                id="quietStart"
                value={profile.quietHoursStart}
                onChange={(e) => updateField("quietHoursStart", e.target.value)}
                className="bg-stone-950 border-stone-700 text-stone-100"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="quietEnd" className="text-xs text-stone-300">
                Quiet Hours End
              </Label>
              <Input
                id="quietEnd"
                value={profile.quietHoursEnd}
                onChange={(e) => updateField("quietHoursEnd", e.target.value)}
                className="bg-stone-950 border-stone-700 text-stone-100"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="escalationMode" className="text-xs text-stone-300">
              Escalation Threshold
            </Label>
            <select
              id="escalationMode"
              value={profile.escalationMode}
              onChange={(e) =>
                updateField(
                  "escalationMode",
                  e.target.value as PropertyProfile["escalationMode"],
                )
              }
              className="w-full h-10 rounded-md bg-stone-950 border border-stone-700 px-3 text-sm text-stone-100 focus:outline-none focus:border-amber-500"
            >
              <option value="urgent-only">
                Urgent only during quiet hours (lockouts, leaks, heat, safety)
              </option>
              <option value="all-silent">
                Escalate all SILENT questions immediately
              </option>
              <option value="manual-only">
                Hold all drafts for morning front-desk review
              </option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-stone-800">
          <div className="text-xs">
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-emerald-400">
                <CheckCircleIcon width={14} height={14} />
                Settings saved locally.
              </span>
            )}
          </div>
          <button
            type="submit"
            className="px-5 py-2 rounded-lg text-sm font-semibold bg-amber-500 text-stone-950 hover:bg-amber-400 transition-colors cursor-pointer"
          >
            Save property profile
          </button>
        </div>
      </form>

      {/* Guardrail & Account Card */}
      <div className="rounded-2xl border border-stone-800 bg-stone-900/70 p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-stone-800 border border-stone-700 flex items-center justify-center text-amber-400">
              <UserIcon width={18} height={18} />
            </div>
            <div>
              <p className="text-sm font-medium text-stone-100">
                {user?.name || "Innkeeper"}
              </p>
              <p className="text-xs text-stone-400">{user?.email || ""}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium text-stone-200 border border-stone-700 hover:bg-stone-800 cursor-pointer"
          >
            <LogOutIcon width={14} height={14} />
            <span>Sign out</span>
          </button>
        </div>

        <div className="rounded-xl bg-stone-950/70 border border-stone-800 p-4 space-y-2 text-xs text-stone-400">
          <div className="flex items-center gap-2 text-emerald-400 font-medium">
            <LockIcon width={14} height={14} />
            <span>Auto-Send Locked ON • Local Demo Persistence</span>
          </div>
          <p className="leading-relaxed">
            House Book sections, inbox drafts, and property settings are stored in{" "}
            <code className="text-stone-300">localStorage</code> keyed to your user ID
            for this live web demo. Multi-staff persistent storage belongs in the PHP
            Laravel backend under <code className="text-stone-300">/server</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
