"use client";

import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { CustomerStats } from "@/lib/types";
import { Panel, StatCard, StatGrid } from "@/components/dashboard/StatCard";
import { StatsView } from "@/components/dashboard/StatsView";
import { StatusBreakdown } from "@/components/dashboard/StatusBreakdown";
import { EmptyState } from "@/components/ui/States";

export default function CustomerDashboard() {
  return (
    <StatsView<CustomerStats> role="customer" text="Your trips and payments at a glance.">
      {(s) =>
        s.totalBookings === 0 ? (
          <EmptyState
            icon="🚗"
            title="No bookings yet"
            text="Find a car or bike and book your first ride."
            action={
              <Link href="/vehicles" className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700">
                Browse vehicles
              </Link>
            }
          />
        ) : (
          <>
            <StatGrid>
              <StatCard label="Total bookings" value={s.totalBookings} href="/dashboard/customer/bookings" />
              <StatCard label="Upcoming trips" value={s.upcomingBookings} hint="Paid or approved, not finished yet" />
              <StatCard label="Total spent" value={formatPrice(s.totalSpent)} href="/dashboard/customer/payments" />
              <StatCard
                label="Awaiting payment"
                value={s.bookingsByStatus.pending}
                tone={s.bookingsByStatus.pending > 0 ? "warning" : "default"}
                hint="Unpaid bookings are held for 30 minutes"
              />
            </StatGrid>
            <Panel title="Bookings by status">
              <StatusBreakdown counts={s.bookingsByStatus} />
            </Panel>
          </>
        )
      }
    </StatsView>
  );
}
