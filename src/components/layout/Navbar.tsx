"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { dashboardPath } from "@/lib/routes";
import { Avatar } from "@/components/ui/Avatar";
import { Logo } from "./Logo";

// The site's main pages, in menu order
export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/vehicles", label: "Vehicles" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const headerClass = "sticky top-0 z-40 border-b border-black/5 bg-paper/80 backdrop-blur-md";

// Shown in place of the Navbar until the URL is known (see layout.tsx)
export function NavbarFallback() {
  return (
    <header className={headerClass}>
      <nav className="mx-auto flex h-16 max-w-6xl items-center px-4">
        <Logo />
      </nav>
    </header>
  );
}

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false); // mobile menu

  // "/" must match only the home page, otherwise Home would be active everywhere
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  async function handleLogout() {
    await logout();
    setOpen(false);
    router.push("/");
  }

  return (
    <header className={headerClass}>
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Logo onClick={() => setOpen(false)} />

        {/* Desktop links, grouped in one pill */}
        <ul className="hidden items-center gap-1 rounded-full border border-black/5 bg-white/70 p-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`block rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  isActive(link.href) ? "bg-ink text-white" : "text-gray-600 hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {/* While we do not know who is logged in, show nothing, so "Log in" does not flash */}
          {loading ? null : user ? (
            <>
              <Link
                href={dashboardPath(user.role)}
                className="hidden rounded-full bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 sm:block"
              >
                Dashboard
              </Link>
              <UserMenu onLogout={handleLogout} />
            </>
          ) : (
            <>
              <Link href="/login" className="hidden px-3 py-2 text-sm font-medium text-gray-700 hover:text-ink sm:block">
                Log in
              </Link>
              <Link href="/register" className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-white transition hover:bg-ink-soft">
                Sign up
              </Link>
            </>
          )}

          {/* Mobile and tablet: menu button */}
          <button
            className="flex size-10 items-center justify-center rounded-full text-ink hover:bg-black/5 lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
              {open ? (
                <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-black/5 bg-paper px-4 pb-5 pt-2 lg:hidden">
          <ul className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={`flex items-center justify-between border-b border-black/5 py-3 font-display text-lg font-semibold ${
                    isActive(link.href) ? "text-emerald-700" : "text-ink"
                  }`}
                >
                  {link.label}
                  <span aria-hidden className="text-gray-300">→</span>
                </Link>
              </li>
            ))}
          </ul>
          {!loading && (
            <div className="mt-4 flex gap-2">
              {user ? (
                <Link href={dashboardPath(user.role)} onClick={() => setOpen(false)} className="flex-1 rounded-full bg-emerald-600 py-2.5 text-center font-medium text-white">
                  Dashboard
                </Link>
              ) : (
                <Link href="/login" onClick={() => setOpen(false)} className="flex-1 rounded-full border border-gray-300 bg-white py-2.5 text-center font-medium">
                  Log in
                </Link>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
}

// The round photo in the corner, opening a small menu
function UserMenu({ onLogout }: { onLogout: () => void }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close when clicking anywhere outside the menu, or pressing Escape
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!user) return null;
  const close = () => setOpen(false);

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)} aria-label="Account menu" aria-expanded={open} className="rounded-full ring-emerald-500 ring-offset-2 ring-offset-paper focus-visible:ring-2">
        <Avatar name={user.name} photo={user.photo} />
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-black/5 bg-white shadow-xl">
          <div className="border-b border-gray-100 px-4 py-3">
            <p className="truncate font-semibold">{user.name}</p>
            <p className="truncate text-xs text-gray-500">{user.email}</p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wide text-emerald-700">{user.role}</p>
          </div>
          <div className="flex flex-col p-1 text-sm">
            <Link href={dashboardPath(user.role)} onClick={close} className="rounded-lg px-3 py-2 hover:bg-gray-100">
              Dashboard
            </Link>
            <Link href="/dashboard/profile" onClick={close} className="rounded-lg px-3 py-2 hover:bg-gray-100">
              Profile
            </Link>
            <button
              onClick={() => {
                close();
                onLogout();
              }}
              className="rounded-lg px-3 py-2 text-left text-red-600 hover:bg-red-50"
            >
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
