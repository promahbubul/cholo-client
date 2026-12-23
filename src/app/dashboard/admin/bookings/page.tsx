"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/lib/api";
import { displayStatus } from "@/lib/booking";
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
  { value: "", label: "All" },
  { value: "pending", label: "Unpaid" },
  { value: "paid", label: "Paid" },
  { value: "approved", label: "Approved" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

// The admin may cancel a booking that is not finished yet (see STATUS_RULES on the server)
const CANCELLABLE: BookingStatus[] = ["pending", "paid", "approved"];

const personName = (p: Booking["customer"]) => (typeof p === "object" ? p : null);

export default function AdminBookingsPage() {
  const [status, setStatus] = useState<BookingStatus | "">("");
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ["admin-bookings", status, page],
    queryFn: () => api<Booking[]>(`/bookings?page=${page}&limit=10${status ? `&status=${status}` : ""}`),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold">All bookings</h1>
        <p className="text-sm text-gray-500">Every booking on Cholo. Cancel one if something went wrong.</p>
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
        <EmptyState icon="📭" title="No bookings" text="No bookings with this status." />
      ) : (
        <>
          <ul className={`flex flex-col gap-3 ${query.isFetching ? "opacity-60" : ""}`}>
            {query.data.data.map((b) => (
              <AdminBookingRow key={b._id} booking={b} />
            ))}
          </ul>
          <Pagination meta={query.data.meta!} onChange={setPage} />
        </>
      )}
    </div>
  );
}

function AdminBookingRow({ booking }: { booking: Booking }) {
  const queryClient = useQueryClient();
  const customer = personName(booking.customer);
  const owner = personName(booking.owner);

  const cancel = useMutation({
    mutationFn: () => api(`/bookings/${booking._id}/status`, { method: "PATCH", body: { status: "cancelled" } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-bookings"] });
      queryClient.invalidateQueries({ queryKey: ["stats", "admin"] });
    },
  });

  function handleCancel() {
    const paid = booking.status !== "pending";
    if (confirm(`Cancel this booking?${paid ? " It is already paid, so the full amount will be refunded to the customer automatically." : ""}`)) cancel.mutate();
  }

  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold">{booking.vehicle?.title ?? "Vehicle removed"}</p>
          <StatusBadge status={displayStatus(booking)} />
          {booking.refund && <RefundBadge status={booking.refund.status} forAdmin />}
        </div>
        <p className="text-sm text-gray-500">
          {formatDate(booking.startDate)} – {formatDate(booking.endDate)} · {booking.totalDays} day
          {booking.totalDays > 1 ? "s" : ""} · <span className="font-semibold text-gray-800">{formatPrice(booking.totalPrice)}</span>
        </p>
        <p className="text-sm">
          👤 {customer?.name ?? "—"} <span className="text-gray-400">→</span> 🔑 {owner?.name ?? "—"}
          <span className="text-gray-500"> (owner)</span>
        </p>
        {cancel.isError && <p className="mt-1 text-sm text-red-600">{cancel.error.message}</p>}
      </div>
      {CANCELLABLE.includes(booking.status) && (
        <Button variant="secondary" className="text-red-600" loading={cancel.isPending} onClick={handleCancel}>
          Cancel booking
        </Button>
      )}
    </li>
  );
}
