import Link from "next/link";
import { Logo } from "./Logo";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { href: "/vehicles", label: "All vehicles" },
      { href: "/vehicles?type=car", label: "Cars" },
      { href: "/vehicles?type=bike", label: "Bikes" },
      { href: "/how-it-works", label: "How it works" },
    ],
  },
  {
    title: "Owners",
    links: [
      { href: "/register?role=owner", label: "List your vehicle" },
      { href: "/how-it-works#owners", label: "How earning works" },
      { href: "/login", label: "Owner log in" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About us" },
      { href: "/contact", label: "Contact" },
      { href: "/how-it-works#faq", label: "FAQ" },
    ],
  },
];

// The site footer. No hooks and no data, so it renders on the server once.
export function Footer() {
  return (
    <footer className="mt-16 bg-ink text-gray-400">
      <div className="road-line opacity-80" aria-hidden />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-5">
        <div className="flex flex-col gap-4 md:col-span-2">
          <Logo light />
          <p className="max-w-xs text-sm leading-relaxed">
            Cars and bikes from owners near you. Pick your dates, pay online, and hit the road.
          </p>
          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 text-xs text-gray-300">
            🔒 Payments secured by SSLCommerz
          </p>
        </div>

        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="mb-4 text-sm font-semibold text-white">{col.title}</h2>
            <ul className="flex flex-col gap-2.5 text-sm">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition hover:text-road">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Cholo. All rights reserved.</p>
          <p>
            Made in Bangladesh · <span className="font-bangla text-sm text-road">চলো, ঘুরে আসি</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
