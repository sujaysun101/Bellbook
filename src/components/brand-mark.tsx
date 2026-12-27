import Link from "next/link";
import { BellIcon } from "@/lib/icons";

export function BrandMark({
  href = "/",
  subtitle,
  compact = false,
}: {
  href?: string;
  subtitle?: string;
  compact?: boolean;
}) {
  return (
    <Link href={href} className="inline-flex items-center gap-3 group focus:outline-none">
      <div
        className={`${
          compact ? "w-8 h-8 rounded-lg" : "w-9 h-9 rounded-xl"
        } bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-stone-950 shadow-sm shadow-amber-900/40 ring-1 ring-amber-400/30 transition-transform group-hover:scale-[1.03]`}
      >
        <BellIcon width={compact ? 16 : 18} height={compact ? 16 : 18} strokeWidth={2.2} />
      </div>
      <div className="leading-tight">
        <span
          className={`font-serif font-semibold tracking-tight text-stone-100 ${
            compact ? "text-lg" : "text-xl"
          }`}
        >
          Bellbook
        </span>
        {subtitle && (
          <p className="text-[11px] text-stone-400 leading-none mt-0.5">{subtitle}</p>
        )}
      </div>
    </Link>
  );
}
