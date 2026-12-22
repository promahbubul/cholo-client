import type { PageMeta } from "@/lib/types";

// Page numbers to show: always the first and last, and two around the current one.
// 1 … 4 5 [6] 7 8 … 20
function pageList(current: number, total: number) {
  const pages: (number | "…")[] = [];
  for (let p = 1; p <= total; p++) {
    if (p === 1 || p === total || Math.abs(p - current) <= 2) pages.push(p);
    else if (pages.at(-1) !== "…") pages.push("…");
  }
  return pages;
}

export function Pagination({ meta, onChange }: { meta: PageMeta; onChange: (page: number) => void }) {
  if (meta.totalPages <= 1) return null;
  const { page, totalPages } = meta;
  const btn = "min-w-9 rounded-lg px-3 py-2 text-sm font-medium transition disabled:opacity-40";

  return (
    <nav className="flex flex-wrap items-center justify-center gap-1" aria-label="Pagination">
      <button className={`${btn} hover:bg-gray-100`} disabled={page <= 1} onClick={() => onChange(page - 1)}>
        ← Prev
      </button>
      {pageList(page, totalPages).map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} className="px-1 text-gray-400">
            …
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onChange(p)}
            aria-current={p === page ? "page" : undefined}
            className={`${btn} ${p === page ? "bg-emerald-600 text-white" : "hover:bg-gray-100"}`}
          >
            {p}
          </button>
        )
      )}
      <button className={`${btn} hover:bg-gray-100`} disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
        Next →
      </button>
    </nav>
  );
}
