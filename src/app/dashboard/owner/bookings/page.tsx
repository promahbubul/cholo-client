"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/lib/api";
import { displayStatus } from "@/lib/booking";
import { todayInDhaka } from "@/lib/dates";
import { formatDate, formatPrice } from "@/lib/format";
import type { Booking, BookingStatus } from "@/lib/types";
import { RefundBadge } from "@/components/bookings/RefundBadge";
import { StatusBadge } from "@/components/bookings/StatusBadge";
import { StatusTabs } from "@/components/bookings/StatusTabs";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { PageLoader } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";

const TABS: { value: BookingStatus | ""; label: string }[] = [
  { value: "paid", label: "Needs approval" },
  { value: "approved", label: "Approved" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "pending", label: "Unpaid" },
  { value: "", label: "All" },
];

export default function OwnerBookingsPage() {
  // Start on what needs the owner's action: paid bookings waiting for approval
  const [status, setStatus] = useState<BookingStatus | "">("paid");
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ["owner-bookings", status, page],
    queryFn: () => api<Booking[]>(`/bookings/owner?page=${page}&limit=10${status ? `&status=${status}` : ""}`),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold">Bookings</h1>
        <p className="text-sm text-gray-500">Bookings of your vehicles. Approve paid bookings and complete them when the vehicle is back.</p>
      </div>

      <StatusTabs
        options={TABS}
        value={status}
        onChange={(s) => {
          setStatus(s);
          setPage(1);
        }}
      />

      {query.isPending ? (
        <PageLoader label="Loading bookings..." />
      ) : query.isError ? (
        <ErrorState message={query.error.message} onRetry={() => query.refetch()} />
      ) : query.data.data.length === 0 ? (
        <EmptyState icon="📭" title="Nothing here" text={status === "paid" ? "No bookings are waiting for your approval." : "No bookings with this status."} />
      ) : (
        <>
          <ul className={`flex flex-col gap-3 ${query.isFetching ? "opacity-60" : ""}`}>
            {query.data.data.map((b) => (
              <OwnerBookingRow key={b._id} booking={b} />
            ))}
          </ul>
          <Pagination meta={query.data.meta!} onChange={setPage} />
        </>
      )}
    </div>
  );
}

function OwnerBookingRow({ booking }: { booking: Booking }) {
  const queryClient = useQueryClient();
  const customer = typeof booking.customer === "object" ? booking.customer : null;
  const hasStarted = booking.startDate.slice(0, 10) <= todayInDhaka();

  // The server's STATUS_RULES decide what is allowed; these buttons only show the
  // moves an owner is allowed to make from the current status.
  const changeStatus = useMutation({
    mutationFn: (status: "approved" | "completed" | "cancelled") =>
      api(`/bookings/${booking._id}/status`, { method: "PATCH", body: { status } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["owner-bookings"] });
      // "completed" adds this booking's money to the balance
      queryClient.invalidateQueries({ queryKey: ["owner-balance"] });
      queryClient.invalidateQueries({ queryKey: ["stats", "owner"] });
    },
  });
  const busy = changeStatus.isPending ? changeStatus.variables : null;

  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold">{booking.vehicle?.title ?? "Vehicle removed"}</p>
          <StatusBadge status={displayStatus(booking)} />
          {booking.refund && <RefundBadge status={booking.refund.status} />}
        </div>
        <p className="text-sm text-gray-500">
          {formatDate(booking.startDate)} – {formatDate(booking.endDate)} · {booking.totalDays} day
          {booking.totalDays > 1 ? "s" : ""} · <span className="font-semibold text-gray-800">{formatPrice(booking.totalPrice)}</span>
        </p>
        {/* The split saved on this booking, so the owner sees exactly what they will get */}
        <p className="text-sm text-gray-500">
          You get <span className="font-semibold text-emerald-700">{formatPrice(booking.ownerEarning)}</span> after{" "}
          {booking.commissionPercent}% commission ({formatPrice(booking.commissionAmount)})
        </p>
        {customer && (
          <p className="text-sm">
            👤 {customer.name} <span className="text-gray-500">· {customer.email}</span>
          </p>
        )}
        {changeStatus.isError && <p className="mt-1 text-sm text-red-600">{changeStatus.error.message}</p>}
      </div>

      <div className="flex flex-wrap gap-2">
        {booking.status === "paid" && (
          <>
            <Button loading={busy === "approved"} disabled={!!busy} onClick={() => changeStatus.mutate("approved")}>
              Approve
            </Button>
            <Button
              variant="secondary"
              className="text-red-600"
              loading={busy === "cancelled"}
              disabled={!!busy}
              onClick={() => confirm("Decline this paid booking? The customer gets the full amount back automatically.") && changeStatus.mutate("cancelled")}
            >
              Decline
            </Button>
          </>
        )}
        {booking.status === "approved" && (
          <Button
            loading={busy === "completed"}
            disabled={!hasStarted}
            title={hasStarted ? undefined : "You can complete it once the rental has started"}
            onClick={() => changeStatus.mutate("completed")}
          >
            Mark completed
          </Button>
        )}
      </div>
    </li>
  );
}
