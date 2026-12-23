import type { Metadata } from "next";
import Link from "next/link";
import { StatusBadge } from "@/components/bookings/StatusBadge";
import { SectionHeading } from "@/components/home/SectionHeading";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "How it works | Cholo",
  description: "How renting and listing a car or bike works on Cholo, step by step.",
};

const RENTER_STEPS = [
  { title: "Create an account", text: "Sign up with email or Google. It takes less than a minute." },
  { title: "Find a vehicle", text: "Filter by car or bike, city, price and seats. Open a listing to see photos and details." },
  { title: "Choose your dates", text: "The calendar greys out days that are taken. Your dates are held for 30 minutes while you pay." },
  { title: "Pay online", text: "You are sent to SSLCommerz to pay with bKash, Nagad, Rocket or card. We confirm the payment with them directly." },
  { title: "Owner approves", text: "The owner checks your booking and approves it. You can follow every step in your dashboard." },
  { title: "Ride", text: "Pick up the vehicle on your start date. The owner marks the trip completed when it is back." },
];

const OWNER_STEPS = [
  { title: "Sign up as an owner", text: "Choose “I want to earn” when you create your account." },
  { title: "List your vehicle", text: "Add photos, the daily price, seats, fuel and where it is. You can hide it any time." },
  { title: "Approve bookings", text: "Customers pay first. Each paid booking waits for you to approve or decline it." },
  { title: "Hand over and complete", text: "Hand over the keys, and mark the booking completed when the vehicle is back." },
];

const STATUSES = [
  { status: "pending", text: "Booked, waiting for payment. Unpaid bookings free up the dates after 30 minutes." },
  { status: "paid", text: "Payment received. Now the owner needs to approve it." },
  { status: "approved", text: "The owner said yes. The trip is on." },
  { status: "completed", text: "The trip is over and the vehicle is back." },
  { status: "cancelled", text: "Called off. If it was already paid, the money goes back to your payment method automatically." },
] as const;

const FAQ = [
  {
    q: "Is paying online safe?",
    a: "Yes. You pay on SSLCommerz, a well-known Bangladeshi payment gateway, so Cholo never sees your card or wallet PIN. Before we confirm a booking, our server checks the payment with SSLCommerz directly.",
  },
  {
    q: "Can two people book the same vehicle for the same days?",
    a: "No. The dates are checked again on the server at the moment of booking, inside a database transaction, so only one booking can win.",
  },
  {
    q: "What happens if I don't finish paying?",
    a: "Nothing is charged. Your booking stays unpaid and the dates are released for others after 30 minutes. You can pay again from My bookings while the hold lasts.",
  },
  {
    q: "Can I cancel?",
    a: "Yes. An unpaid booking you can cancel any time, free. A paid or approved booking you can cancel from My bookings until the day the rental starts: the money goes back to your payment method automatically, minus a 2% cancellation fee. If the owner declines your booking, or we cancel it, you get the full amount back.",
  },
  {
    q: "What do I need at pickup?",
    a: "Your account details and a valid driving licence for the vehicle type. The owner may ask to see it before handing over the keys.",
  },
  {
    q: "How much does listing cost for owners?",
    a: "Listing a vehicle is free. You set the daily price, and the customer pays that price times the number of days.",
  },
];

function Steps({ steps }: { steps: { title: string; text: string }[] }) {
  return (
    <ol className="grid gap-4 sm:grid-cols-2">
      {steps.map((step, i) => (
        <li key={step.title} className="flex gap-4 rounded-3xl border border-black/5 bg-white p-6 shadow-sm">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ink font-display font-bold text-road">{i + 1}</span>
          <div>
            <h3 className="font-display text-lg font-bold text-ink">{step.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-gray-600">{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function HowItWorksPage() {
  return (
    <main className="flex flex-col">
      <PageHeader
        eyebrow="How it works"
        title="Simple for renters. Fair for owners."
        text="Everything that happens between finding a ride and handing back the keys."
      />

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-24 px-4 pt-20">
        <section id="renters" className="flex scroll-mt-24 flex-col gap-8">
          <SectionHeading eyebrow="For renters" title="Renting a car or bike" />
          <Steps steps={RENTER_STEPS} />
        </section>

        <section id="owners" className="flex scroll-mt-24 flex-col gap-8">
          <SectionHeading
            eyebrow="For owners"
            title="Earning from your vehicle"
            action={
              <Link href="/register?role=owner" className="w-fit rounded-full bg-ink px-5 py-2.5 font-semibold text-white hover:bg-ink-soft">
                List your vehicle
              </Link>
            }
          />
          <Steps steps={OWNER_STEPS} />
        </section>

        <section className="flex flex-col gap-8">
          <SectionHeading eyebrow="Booking status" title="What each status means" text="You will see these on every booking in your dashboard." />
          <ul className="divide-y divide-gray-100 rounded-3xl border border-black/5 bg-white">
            {STATUSES.map((s) => (
              <li key={s.status} className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:gap-6">
                <span className="sm:w-48"><StatusBadge status={s.status} /></span>
                <p className="text-sm text-gray-600">{s.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="faq" className="flex scroll-mt-24 flex-col gap-8">
          <SectionHeading eyebrow="FAQ" title="Questions people ask" />
          {/* <details> opens and closes by itself: no JavaScript needed */}
          <div className="flex flex-col gap-3">
            {FAQ.map((item) => (
              <details key={item.q} className="group rounded-2xl border border-black/5 bg-white px-6 py-4 open:shadow-sm">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-semibold text-ink">
                  {item.q}
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gray-100 transition group-open:rotate-45" aria-hidden>
                    +
                  </span>
                </summary>
                <p className="pt-3 leading-relaxed text-gray-600">{item.a}</p>
              </details>
            ))}
          </div>
          <p className="text-gray-600">
            Still not sure?{" "}
            <Link href="/contact" className="font-semibold text-emerald-700 hover:underline">
              Send us a message
            </Link>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
