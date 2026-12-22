import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  label: string;
  value: ReactNode;
  hint?: ReactNode; // a small line under the number, e.g. "3 cars · 2 bikes"
  href?: string; // makes the whole card a link, e.g. to the list behind the number
  tone?: "default" | "warning"; // warning: something needs attention
};

// One number on a dashboard, with a label above it
export function StatCard({ label, value, hint, href, tone = "default" }: Props) {
  const box = `flex flex-col gap-1 rounded-2xl border bg-white p-4 ${
    tone === "warning" ? "border-amber-300 bg-amber-50" : "border-gray-200"
  } ${href ? "transition hover:border-emerald-500 hover:shadow-sm" : ""}`;

  const content = (
    <>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold tabular-nums">{value}</p>
      {hint && <p className="text-xs text-gray-500">{hint}</p>}
    </>
  );

  return href ? (
    <Link href={href} className={box}>
      {content}
    </Link>
  ) : (
    <div className={box}>{content}</div>
  );
}

// The row of cards: 1 column on a phone, 2 on a tablet, up to 4 on desktop
export function StatGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">{children}</div>;
}

// A white box with a title, used around each chart
export function Panel({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4">
      <div>
        <h2 className="font-semibold">{title}</h2>
        {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}
