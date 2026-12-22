import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact/ContactForm";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Contact | Cholo",
  description: "Questions about a booking, a payment or listing your vehicle? Send the Cholo team a message.",
};

const HELP = [
  { icon: "❓", title: "Quick answers", text: "Payments, cancelling and pickup are covered in the FAQ.", href: "/how-it-works#faq", link: "Read the FAQ" },
  { icon: "🔑", title: "For owners", text: "How listing, approving and completing bookings works.", href: "/how-it-works#owners", link: "Owner guide" },
  { icon: "📋", title: "Your bookings", text: "Status, payments and receipts are all in your dashboard.", href: "/dashboard", link: "Open dashboard" },
];

export default function ContactPage() {
  return (
    <main className="flex flex-col">
      <PageHeader
        eyebrow="Contact"
        title="Talk to a human"
        text="A question about a booking, a payment, or listing your vehicle? Write to us."
      />

      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 pt-16 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ContactForm />
        </div>

        <aside className="flex flex-col gap-4 lg:col-span-2">
          {HELP.map((h) => (
            <div key={h.title} className="flex gap-4 rounded-3xl border border-black/5 bg-white p-6">
              <p className="text-2xl" aria-hidden>{h.icon}</p>
              <div className="flex flex-col gap-1">
                <h2 className="font-display text-lg font-bold text-ink">{h.title}</h2>
                <p className="text-sm text-gray-600">{h.text}</p>
                <Link href={h.href} className="mt-1 text-sm font-semibold text-emerald-700 hover:underline">
                  {h.link} →
                </Link>
              </div>
            </div>
          ))}
          <div className="rounded-3xl bg-ink p-6 text-gray-300">
            <p className="text-xs font-semibold uppercase tracking-widest text-road">Based in</p>
            <p className="mt-1 font-display text-2xl font-bold text-white">Dhaka, Bangladesh</p>
            <p className="mt-2 text-sm">We reply by email to the address you give us.</p>
          </div>
        </aside>
      </div>
    </main>
  );
}
