"use client";

import { formatPrice } from "@/lib/format";
import type { OwnerStats } from "@/lib/types";
import { MonthlyBarChart } from "@/components/dashboard/MonthlyBarChart";
import { Panel, StatCard, StatGrid } from "@/components/dashboard/StatCard";
import { StatsView } from "@/components/dashboard/StatsView";
import { StatusBreakdown } from "@/components/dashboard/StatusBreakdown";

export default function OwnerDashboard() {
  return (
    <StatsView<OwnerStats> role="owner" text="How your vehicles are doing.">
      {(s) => (
        <>
          <StatGrid>
            <StatCard
              label="Vehicles"
              value={s.totalVehicles}
              hint={`${s.availableVehicles} listed, ${s.totalVehicles - s.availableVehicles} hidden`}
              href="/dashboard/owner/vehicles"
            />
            <StatCard label="Bookings" value={s.totalBookings} href="/dashboard/owner/bookings" />
            <StatCard
              label="Need your approval"
              value={s.pendingApprovals}
              tone={s.pendingApprovals > 0 ? "warning" : "default"}
              hint={s.pendingApprovals > 0 ? "Paid bookings waiting for you" : "All caught up"}
              href="/dashboard/owner/bookings"
            />
            <StatCard
              label="Earnings"
              value={formatPrice(s.totalEarnings)}
              hint={`After commission · ${formatPrice(s.availableBalance)} ready to withdraw`}
              href="/dashboard/owner/earnings"
            />
          </StatGrid>
          <div className="grid gap-4 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <Panel
                title="Earnings"
                subtitle={`After commission, by the month a booking was completed. ${formatPrice(s.upcomingEarnings)} more on the way from paid bookings.`}
              >
                <MonthlyBarChart data={s.monthlyEarnings} label="Earnings" />
              </Panel>
            </div>
            <div className="lg:col-span-2">
              <Panel title="Bookings by status">
                <StatusBreakdown counts={s.bookingsByStatus} />
              </Panel>
            </div>
          </div>
        </>
      )}
    </StatsView>
  );
}
