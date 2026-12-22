"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { usePayNow } from "@/hooks/usePayNow";
import { api, ApiError } from "@/lib/api";
import { countDays, overlapsAny } from "@/lib/dates";
import { formatDate, formatPrice } from "@/lib/format";
import { loginUrl } from "@/lib/routes";
import type { Booking, DateRange, Vehicle } from "@/lib/types";
import { bookingDatesSchema, MAX_BOOKING_DAYS } from "@/lib/validation";
import { Button } from "@/components/ui/Button";
import { AvailabilityCalendar } from "@/components/vehicles/AvailabilityCalendar";

type Selection = { start?: string; end?: string };

// Pick dates on the calendar, see the price, then book and pay
export function BookingPanel({ vehicle, booked }: { vehicle: Vehicle; booked: DateRange[] }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const payNow = usePayNow();

  const [selection, setSelection] = useState<Selection>({});
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);

  // First click = start date, second click = end date, third click starts over
  function handlePick(day: string) {
    setError("");
    const { start, end } = selection;
    if (!start || end || day < start) return setSelection({ start: day });

    if (overlapsAny(start, day, booked)) {
      return setError("Your dates include days that are already booked. Pick another range.");
    }
    if (countDays(start, day) > MAX_BOOKING_DAYS) {
      return setError(`You can book at most ${MAX_BOOKING_DAYS} days at a time.`);
    }
    setSelection({ start, end: day });
  }

  // One day is fine too: picking only a start means pick-up and return on the same day
  const startDate = selection.start;
  const endDate = selection.end ?? selection.start;
  const days = startDate && endDate ? countDays(startDate, endDate) : 0;
  // Only for display. The server calculates the real price from its own database.
  const total = days * vehicle.pricePerDay;

  async function handleBook() {
    setError("");
    const parsed = bookingDatesSchema.safeParse({ startDate, endDate });
    if (!parsed.success) return setError(parsed.error.issues[0]!.message);

    setCreating(true);
    let booking: Booking;
    try {
      ({ data: booking } = await api<Booking>("/bookings", {
        method: "POST",
        body: { vehicleId: vehicle._id, ...parsed.data },
      }));
    } catch (err) {
      setCreating(false);
      if (err instanceof ApiError && err.status === 409) {
        // Someone booked these dates a moment ago: show the fresh calendar
        await queryClient.invalidateQueries({ queryKey: ["booked-dates", vehicle._id] });
        setSelection({});
      }
      return setError(err instanceof ApiError ? err.message : "Could not create the booking");
    }

    // The booking exists now (pending, dates held for 30 minutes). Go and pay.
    payNow.mutate(booking._id, {
      onError: (err) => {
        setCreating(false);
        setError(
          `Your booking is saved, but the payment page could not open (${err.message}). ` +
            "You can pay from My bookings within 30 minutes."
        );
      },
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <AvailabilityCalendar booked={booked} selection={selection} onPick={vehicle.isAvailable ? handlePick : undefined} />

      {startDate && endDate ? (
        <div className="rounded-xl bg-gray-50 p-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Pick-up</span>
            <span className="font-medium">{formatDate(startDate)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Return</span>
            <span className="font-medium">{formatDate(endDate)}</span>
          </div>
          <div className="mt-2 flex justify-between border-t border-gray-200 pt-2">
            <span className="text-gray-500">
              {days} day{days > 1 ? "s" : ""} × {formatPrice(vehicle.pricePerDay)}
            </span>
            <span className="text-base font-bold">{formatPrice(total)}</span>
          </div>
        </div>
      ) : (
        vehicle.isAvailable && <p className="text-sm text-gray-500">Click a start date, then an end date.</p>
      )}

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <BookingAction
        canBook={vehicle.isAvailable && !!startDate}
        loading={creating}
        total={total}
        onBook={handleBook}
        vehicleId={vehicle._id}
        role={user?.role}
      />
    </div>
  );
}

// The button changes with who is looking: a guest, a customer, or an owner/admin
function BookingAction({ canBook, loading, total, onBook, vehicleId, role }: {
  canBook: boolean;
  loading: boolean;
  total: number;
  onBook: () => void;
  vehicleId: string;
  role?: string;
}) {
  if (!role) {
    return (
      <Link
        href={loginUrl(`/vehicles/${vehicleId}`)} // come back to this vehicle after logging in
        className="rounded-lg bg-emerald-600 px-4 py-2.5 text-center font-medium text-white hover:bg-emerald-700"
      >
        Log in to book
      </Link>
    );
  }
  if (role !== "customer") {
    return <p className="rounded-lg bg-gray-100 px-3 py-2 text-sm text-gray-600">Only customer accounts can book vehicles.</p>;
  }
  return (
    <>
      <Button onClick={onBook} disabled={!canBook} loading={loading} className="py-2.5">
        {canBook ? `Book & pay ${formatPrice(total)}` : "Pick your dates"}
      </Button>
      <p className="text-center text-xs text-gray-400">
        Secure payment with SSLCommerz. Your dates are held for 30 minutes while you pay.
      </p>
    </>
  );
}
