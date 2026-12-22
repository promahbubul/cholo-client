import Link from "next/link";

// The Cholo wordmark: the English name plus "চলো" ("let's go" in Bangla).
// light = for dark backgrounds (footer, hero).
export function Logo({ light = false, onClick }: { light?: boolean; onClick?: () => void }) {
  return (
    <Link href="/" onClick={onClick} className="group flex items-center gap-2" aria-label="Cholo home">
      <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-600 transition group-hover:rotate-[-6deg]">
        {/* A road with a dashed centre line */}
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
          <path d="M8 3 5 21M16 3l3 18" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M12 4v3M12 10.5v3M12 17v3" stroke="#f4b73e" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </span>
      <span className={`font-display text-xl font-bold tracking-tight ${light ? "text-white" : "text-ink"}`}>
        Cholo
        <span className="ml-1 font-bangla text-base font-semibold text-road">চলো</span>
      </span>
    </Link>
  );
}
