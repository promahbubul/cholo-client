import Link from "next/link";

const PERKS = [
  { title: "Your price", text: "Set the daily rate and change it any time." },
  { title: "Your call", text: "Every paid booking waits for your approval." },
  { title: "Paid online", text: "Customers pay through SSLCommerz before the trip." },
];

// Section 4: invite vehicle owners to list on Cholo
export function OwnerCta() {
  return (
    <section className="px-3 pt-24 sm:px-4">
      <div className="relative mx-auto grid max-w-6xl gap-10 overflow-hidden rounded-[2rem] bg-road px-6 py-12 text-ink sm:px-10 lg:grid-cols-2 lg:items-center lg:py-16">
        {/* A big faded road behind the content */}
        <svg viewBox="0 0 200 200" className="pointer-events-none absolute -right-10 -top-10 size-80 text-ink/10" aria-hidden>
          <path d="M60 0 20 200M140 0l40 200" stroke="currentColor" strokeWidth="10" fill="none" />
          <path d="M100 10v30M100 70v30M100 130v30" stroke="currentColor" strokeWidth="10" strokeLinecap="round" />
        </svg>

        <div className="relative flex flex-col items-start gap-5">
          <p className="rounded-full bg-ink px-3 py-1 text-xs font-semibold uppercase tracking-widest text-road">For owners</p>
          <h2 className="font-display text-4xl font-bold leading-tight sm:text-5xl">
            Your car earns while it would be parked.
          </h2>
          <p className="max-w-md text-ink/80">
            List a car or bike in a few minutes. You decide the price and who gets the keys.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/register?role=owner" className="rounded-full bg-ink px-6 py-3 font-semibold text-white transition hover:bg-ink-soft">
              List your vehicle
            </Link>
            <Link href="/how-it-works#owners" className="rounded-full border-2 border-ink px-6 py-3 font-semibold transition hover:bg-ink hover:text-white">
              How earning works
            </Link>
          </div>
        </div>

        <ul className="relative grid gap-3">
          {PERKS.map((perk, i) => (
            <li key={perk.title} className="flex items-start gap-4 rounded-2xl bg-white/60 p-5 backdrop-blur">
              <span className="font-display text-3xl font-bold text-ink/30">{i + 1}</span>
              <div>
                <h3 className="font-display text-lg font-bold">{perk.title}</h3>
                <p className="text-sm text-ink/70">{perk.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
