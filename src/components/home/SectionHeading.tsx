import type { ReactNode } from "react";

// The heading every home section starts with: a small label, the title, and an optional link on the right
export function SectionHeading({ eyebrow, title, text, action, light = false }: {
  eyebrow: string;
  title: ReactNode;
  text?: string;
  action?: ReactNode;
  light?: boolean; // for dark sections
}) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div className="flex max-w-xl flex-col gap-3">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-emerald-600">
          <span className="road-line w-8" aria-hidden /> {eyebrow}
        </p>
        <h2 className={`font-display text-3xl font-bold sm:text-4xl ${light ? "text-white" : "text-ink"}`}>{title}</h2>
        {text && <p className={light ? "text-gray-400" : "text-gray-600"}>{text}</p>}
      </div>
      {action}
    </div>
  );
}
