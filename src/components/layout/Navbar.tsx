"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { dashboardPath } from "@/lib/routes";

// Shown in place of the Navbar until the URL is known (see layout.tsx)
export function NavbarFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center px-4">
        <Link href="/" className="text-xl font-bold text-emerald-700">
          Cholo
        </Link>
      </nav>
    </header>
  );
}

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false); // mobile menu

  async function handleLogout() {
    await logout();
    setOpen(false);
    router.push("/");
  }

  const linkClass = (href: string) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      pathname.startsWith(href) ? "bg-emerald-50 text-emerald-700" : "text-gray-700 hover:bg-gray-100"
    }`;

  // The right side depends on who is logged in. While we do not know yet, show nothing,
  // so "Log in" does not flash for a logged-in user.
  const authLinks = loading ? null : user ? (
    <>
      <Link href={dashboardPath(user.role)} className={linkClass("/dashboard")} onClick={() => setOpen(false)}>
        Dashboard
      </Link>
      <button onClick={handleLogout} className="rounded-lg px-3 py-2 text-left text-sm font-medium text-gray-700 hover:bg-gray-100">
        Log out
      </button>
    </>
  ) : (
    <>
      <Link href="/login" className={linkClass("/login")} onClick={() => setOpen(false)}>
        Log in
      </Link>
      <Link
        href="/register"
        className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        onClick={() => setOpen(false)}
      >
        Sign up
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="text-xl font-bold text-emerald-700">
          Cholo
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-1 md:flex">
          <Link href="/vehicles" className={linkClass("/vehicles")}>
            Browse vehicles
          </Link>
          {authLinks}
        </div>

        {/* Mobile toggle */}
        <button
          className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? "✕" : "☰"}
        </button>
      </nav>

      {open && (
        <div className="flex flex-col gap-1 border-t border-gray-200 px-4 py-3 md:hidden">
          <Link href="/vehicles" className={linkClass("/vehicles")} onClick={() => setOpen(false)}>
            Browse vehicles
          </Link>
          {authLinks}
        </div>
      )}
    </header>
  );
}
