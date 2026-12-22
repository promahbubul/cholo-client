import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeading } from "@/components/home/SectionHeading";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "About | Cholo",
  description: "Why we built Cholo, a car and bike rental marketplace for Bangladesh.",
};

const VALUES = [
  {
    icon: "🤝",
    title: "Trust first",
    text: "Every payment is checked with the gateway before a booking is confirmed, and a date can never be sold twice.",
  },
  {
    icon: "⚖️",
    title: "Fair to both sides",
    text: "Owners set their own price and approve every booking. Renters see the full price before they pay.",
  },
  {
    icon: "⚡",
    title: "Simple by default",
    text: "Search, pick dates, pay. No phone calls to check if a car is free, no cash deposits to arrange.",
  },
];

const LOCAL = [
  { title: "Prices in Taka", text: "Every price is in ৳, per day, with nothing added at checkout." },
  { title: "Local payments", text: "bKash, Nagad, Rocket and cards through SSLCommerz." },
  { title: "Dhaka time", text: "Rental days follow Bangladesh time, so a booked day is the day you expect." },
  { title: "Cars and bikes", text: "From family sedans to 150cc bikes for getting through traffic." },
];

export default function AboutPage() {
  return (
    <main className="flex flex-col">
      <PageHeader
        eyebrow="About Cholo"
        title={
          <>
            We just want you to say <span className="font-bangla text-road">চলো</span>
          </>
        }
        text="A marketplace where people with a spare car or bike meet people who need one."
      />

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-24 px-4 pt-20">
        {/* The story */}
        <section className="grid gap-10 lg:grid-cols-5 lg:items-center">
          <figure className="flex flex-col gap-4 rounded-[2rem] bg-road p-8 text-ink lg:col-span-2">
            <p className="font-bangla text-7xl font-bold leading-none">চলো</p>
            <figcaption className="text-sm font-medium">
              <span className="font-semibold">/cho·lo/</span> · Bangla for <em>“let’s go”</em>. What friends say right before a trip.
            </figcaption>
          </figure>
          <div className="flex flex-col gap-5 text-lg leading-relaxed text-gray-700 lg:col-span-3">
            <h2 className="font-display text-3xl font-bold text-ink sm:text-4xl">Why we built it</h2>
            <p>
              Renting a car or bike in Bangladesh usually means a chain of phone calls: is it free on Friday, what is the
              price, can you send a photo, how do I pay? Meanwhile, many good vehicles sit parked most of the week.
            </p>
            <p>
              Cholo puts both sides on one page. Owners list what they have and decide who gets the keys. Renters see
              what is free on their dates and pay online in a minute.
            </p>
          </div>
        </section>

        {/* Values */}
        <section className="flex flex-col gap-8">
          <SectionHeading eyebrow="What we care about" title="Three promises" />
          <div className="grid gap-4 md:grid-cols-3">
            {VALUES.map((v, i) => (
              <div
                key={v.title}
                className={`flex flex-col gap-3 rounded-3xl p-7 ${i === 0 ? "bg-ink text-white" : "border border-black/5 bg-white"}`}
              >
                <p className="text-4xl" aria-hidden>{v.icon}</p>
                <h3 className={`font-display text-xl font-bold ${i === 0 ? "text-road" : "text-ink"}`}>{v.title}</h3>
                <p className={`text-sm leading-relaxed ${i === 0 ? "text-gray-300" : "text-gray-600"}`}>{v.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Local details */}
        <section className="flex flex-col gap-8">
          <SectionHeading eyebrow="Made for here" title="Built for Bangladesh" />
          <dl className="grid gap-px overflow-hidden rounded-3xl border border-black/5 bg-black/5 sm:grid-cols-2 lg:grid-cols-4">
            {LOCAL.map((item) => (
              <div key={item.title} className="flex flex-col gap-2 bg-white p-6">
                <dt className="font-display text-lg font-bold text-ink">{item.title}</dt>
                <dd className="text-sm text-gray-600">{item.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Call to action */}
        <section className="flex flex-col items-center gap-5 text-center">
          <h2 className="font-display text-3xl font-bold text-ink sm:text-4xl">Ready to go?</h2>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/vehicles" className="rounded-full bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700">
              Browse vehicles
            </Link>
            <Link href="/register?role=owner" className="rounded-full border-2 border-ink px-6 py-3 font-semibold text-ink hover:bg-ink hover:text-white">
              List your vehicle
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
