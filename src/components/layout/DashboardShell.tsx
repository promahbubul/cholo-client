"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import type { Role } from "@/lib/types";

type MenuItem = { href: string; label: string };

// Each role gets its own menu
const MENUS: Record<Role, MenuItem[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview" },
    { href: "/dashboard/customer/bookings", label: "My bookings" },
    { href: "/dashboard/customer/payments", label: "Payments" },
    { href: "/dashboard/profile", label: "Profile" },
  ],
  owner: [
    { href: "/dashboard/owner", label: "Overview" },
    { href: "/dashboard/owner/vehicles", label: "My vehicles" },
    { href: "/dashboard/owner/bookings", label: "Bookings" },
    { href: "/dashboard/owner/earnings", label: "Earnings" },
    { href: "/dashboard/profile", label: "Profile" },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview" },
    { href: "/dashboard/admin/users", label: "Users" },
    { href: "/dashboard/admin/bookings", label: "Bookings" },
    { href: "/dashboard/admin/payments", label: "Payments" },
    { href: "/dashboard/admin/withdrawals", label: "Withdrawals" },
    { href: "/dashboard/admin/messages", label: "Messages" },
    { href: "/dashboard/admin/settings", label: "Settings" },
    { href: "/dashboard/profile", label: "Profile" },
  ],
};

export function DashboardShell({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const pathname = usePathname();
  if (!user) return null; // <RequireAuth> above makes sure this does not happen

  const menu = MENUS[user.role];
  // "Overview" (/dashboard/owner) must not stay highlighted on /dashboard/owner/vehicles
  const isActive = (href: string) =>
    href === menu[0]!.href ? pathname === href : pathname.startsWith(href);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 md:flex-row">
      {/* Sidebar on desktop, a scrollable row of tabs on mobile */}
      <aside className="md:w-56 md:shrink-0">
        <div className="mb-3 hidden md:block">
          <p className="font-semibold">{user.name}</p>
          <p className="text-xs uppercase tracking-wide text-emerald-700">{user.role}</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto md:flex-col">
          {menu.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive(item.href) ? "bg-emerald-600 text-white" : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <section className="min-w-0 flex-1">{children}</section>
    </div>
  );
}
