import type { ReactNode } from "react";

// The top of the content pages (How it works, About, Contact)
export function PageHeader({ eyebrow, title, text }: { eyebrow: string; title: ReactNode; text: string }) {
  return (
    <header className="px-3 pt-3 sm:px-4">
      <div className="dot-grid relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-ink px-6 py-14 text-center sm:py-20">
        <div className="pointer-events-none absolute left-1/2 top-0 size-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/25 blur-3xl" aria-hidden />
        <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-road">{eyebrow}</p>
          <h1 className="font-display text-4xl font-bold text-white sm:text-6xl">{title}</h1>
          <p className="text-lg text-gray-300">{text}</p>
        </div>
      </div>
    </header>
  );
}
