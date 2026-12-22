"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { usePayNow } from "@/hooks/usePayNow";
import { api } from "@/lib/api";
import { canPay, displayStatus, formatTime, holdEndsAt } from "@/lib/booking";
import { formatDate, formatPrice } from "@/lib/format";
import type { Booking, BookingStatus } from "@/lib/types";
import { StatusBadge } from "@/components/bookings/StatusBadge";
import { StatusTabs } from "@/components/bookings/StatusTabs";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { PageLoader } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { VehicleImage } from "@/components/vehicles/VehicleImage";

const TABS: { value: BookingStatus | ""; label: string }[] = [
  { value: "", label: "All" },
  { value: "pending", label: "Unpaid" },
  { value: "paid", label: "Paid" },
  { value: "approved", label: "Approved" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export default function MyBookingsPage() {
  const [status, setStatus] = useState<BookingStatus | "">("");
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ["my-bookings", status, page],
    queryFn: () => api<Booking[]>(`/bookings/my?page=${page}&limit=10${status ? `&status=${status}` : ""}`),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold">My bookings</h1>
        <p className="text-sm text-gray-500">Every booking you made, with its payment status.</p>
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
        <PageLoader label="Loading your bookings..." />
      ) : query.isError ? (
        <ErrorState message={query.error.message} onRetry={() => query.refetch()} />
      ) : query.data.data.length === 0 ? (
        <EmptyState
          icon="🗓️"
          title={status ? "No bookings with this status" : "No bookings yet"}
          text="Find a car or bike you like, pick your dates and pay online."
          action={<Link href="/vehicles" className="font-medium text-emerald-700 hover:underline">Browse vehicles</Link>}
        />
      ) : (
        <>
          <ul className={`flex flex-col gap-3 ${query.isFetching ? "opacity-60" : ""}`}>
            {query.data.data.map((b) => (
              <BookingRow key={b._id} booking={b} />
            ))}
          </ul>
          <Pagination meta={query.data.meta!} onChange={setPage} />
        </>
      )}
    </div>
  );
}

function BookingRow({ booking }: { booking: Booking }) {
  const queryClient = useQueryClient();
  const payNow = usePayNow();
  const shown = displayStatus(booking);

  // After cancelling or deleting, refetch every list and stat that may have changed
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["my-bookings"] });

  const cancel = useMutation({
    mutationFn: () => api(`/bookings/${booking._id}/status`, { method: "PATCH", body: { status: "cancelled" } }),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: () => api(`/bookings/${booking._id}`, { method: "DELETE" }),
    onSuccess: refresh,
  });
  const error = payNow.error ?? cancel.error ?? remove.error;

  return (
    <li className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center">
      <div className="h-20 w-full shrink-0 overflow-hidden rounded-xl bg-gray-100 sm:w-28">
        <VehicleImage src={booking.vehicle?.images[0]} alt={booking.vehicle?.title ?? ""} className="size-full object-cover" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          {booking.vehicle ? (
            <Link href={`/vehicles/${booking.vehicle._id}`} className="font-semibold hover:text-emerald-700">
              {booking.vehicle.title}
            </Link>
          ) : (
            <span className="font-semibold text-gray-400">Vehicle removed</span>
          )}
          <StatusBadge status={shown} />
        </div>
        <p className="text-sm text-gray-500">
          {formatDate(booking.startDate)} – {formatDate(booking.endDate)} · {booking.totalDays} day
          {booking.totalDays > 1 ? "s" : ""}
        </p>
        <p className="font-bold">{formatPrice(booking.totalPrice)}</p>
        {canPay(booking) && (
          <p className="text-xs text-amber-700">Pay before {formatTime(holdEndsAt(booking))} or the dates are released.</p>
        )}
        {error && <p className="text-sm text-red-600">{error.message}</p>}
      </div>

      {/* Which buttons a customer gets depends on the status (the server enforces the same rules) */}
      <div className="flex gap-2 sm:flex-col">
        {canPay(booking) && (
          <Button onClick={() => payNow.mutate(booking._id)} loading={payNow.isPending || payNow.isSuccess}>
            Pay now
          </Button>
        )}
        {booking.status === "pending" && shown !== "expired" && (
          <Button
            variant="secondary"
            loading={cancel.isPending}
            onClick={() => confirm("Cancel this booking? The dates will be released.") && cancel.mutate()}
          >
            Cancel
          </Button>
        )}
        {(shown === "expired" || booking.status === "cancelled") && (
          <Button
            variant="secondary"
            loading={remove.isPending}
            onClick={() => confirm("Remove this booking from your history?") && remove.mutate()}
          >
            Delete
          </Button>
        )}
      </div>
    </li>
  );
}
