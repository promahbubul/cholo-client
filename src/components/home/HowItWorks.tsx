import Link from "next/link";
import { SectionHeading } from "./SectionHeading";

const STEPS = [
  {
    icon: "🔎",
    title: "Find your ride",
    text: "Search by car or bike, city and price. Every listing shows photos, seats, fuel and the owner.",
  },
  {
    icon: "📅",
    title: "Pick dates & pay",
    text: "The calendar shows which days are free. Pay with bKash, Nagad or card, and the dates are yours.",
  },
  {
    icon: "🔑",
    title: "Pick up & go",
    text: "The owner approves your booking. Collect the keys on your start date and enjoy the trip.",
  },
];

// Section 3: three steps from search to keys, joined by a road marking
export function HowItWorks() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 pt-24">
      <SectionHeading
        eyebrow="How it works"
        title="From search to keys in three steps"
        action={
          <Link href="/how-it-works" className="group flex items-center gap-1 whitespace-nowrap font-semibold text-emerald-700">
            Read the details <span className="transition group-hover:translate-x-1">→</span>
          </Link>
        }
      />

      <ol className="relative grid gap-6 md:grid-cols-3">
        {/* The road behind the numbers: across on desktop, down on mobile */}
        <div className="road-line absolute left-[16%] right-[16%] top-7 hidden md:block" aria-hidden />
        <div className="road-line-vertical absolute bottom-10 left-7 top-10 md:hidden" aria-hidden />

        {STEPS.map((step, i) => (
          <li key={step.title} className="relative flex gap-5 md:flex-col md:items-center md:text-center">
            <span className="relative flex size-14 shrink-0 items-center justify-center rounded-2xl bg-ink font-display text-xl font-bold text-road shadow-lg">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="flex flex-col gap-2 rounded-3xl border border-black/5 bg-white p-6 shadow-sm md:w-full">
              <p className="text-3xl" aria-hidden>{step.icon}</p>
              <h3 className="font-display text-xl font-bold text-ink">{step.title}</h3>
              <p className="text-sm leading-relaxed text-gray-600">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
