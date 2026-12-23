"use client";

import { formatPrice } from "@/lib/format";
import type { AdminStats } from "@/lib/types";
import { MonthlyBarChart } from "@/components/dashboard/MonthlyBarChart";
import { Panel, StatCard, StatGrid } from "@/components/dashboard/StatCard";
import { StatsView } from "@/components/dashboard/StatsView";
import { StatusBreakdown } from "@/components/dashboard/StatusBreakdown";

export default function AdminDashboard() {
  return (
    <StatsView<AdminStats> role="admin" text="Everything happening on Cholo.">
      {(s) => (
        <>
          <StatGrid>
            <StatCard
              label="Users"
              value={s.totalUsers}
              hint={`${s.usersByRole.customer} customers · ${s.usersByRole.owner} owners · ${s.blockedUsers} blocked`}
              href="/dashboard/admin/users"
            />
            <StatCard
              label="Vehicles"
              value={s.totalVehicles}
              hint={`${s.vehiclesByType.car} cars · ${s.vehiclesByType.bike} bikes`}
            />
            <StatCard label="Bookings" value={s.totalBookings} href="/dashboard/admin/bookings" />
            <StatCard
              label="Revenue"
              value={formatPrice(s.totalRevenue)}
              hint={`After refunds · ${s.successfulPayments} successful payments`}
              href="/dashboard/admin/payments"
            />
          </StatGrid>

          {/* Where the money stands: what Cholo earned, and what it holds for owners */}
          <StatGrid>
            <StatCard
              label="Commission earned"
              value={formatPrice(s.totalCommission)}
              hint={`From completed bookings · ${s.commissionPercent}% on new bookings`}
              href="/dashboard/admin/settings"
            />
            <StatCard
              label="Owed to owners"
              value={formatPrice(s.ownersPayable)}
              hint="Earned after commission, not sent yet"
            />
            <StatCard
              label="Withdrawals to pay"
              value={s.pendingWithdrawals.count}
              tone={s.pendingWithdrawals.count > 0 ? "warning" : "default"}
              hint={s.pendingWithdrawals.count > 0 ? `${formatPrice(s.pendingWithdrawals.amount)} requested` : "All paid"}
              href="/dashboard/admin/withdrawals"
            />
            <StatCard
              label="Refund fees"
              value={formatPrice(s.refundCharges)}
              hint={
                `${formatPrice(s.totalRefunded)} refunded` +
                (s.refunds.processing > 0 ? ` · ${s.refunds.processing} on the way` : "")
              }
              href="/dashboard/admin/payments"
            />
          </StatGrid>

          {s.refunds.failed > 0 && (
            <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              {s.refunds.failed} refund{s.refunds.failed > 1 ? "s" : ""} could not start at SSLCommerz. Open Payments and
              press Retry refund.
            </p>
          )}

          <div className="grid gap-4 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <Panel title="Revenue" subtitle="Payments minus refunds, last 6 months">
                <MonthlyBarChart data={s.monthlyRevenue} label="Revenue" />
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
