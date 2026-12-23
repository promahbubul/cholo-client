"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { usePayNow } from "@/hooks/usePayNow";
import { api } from "@/lib/api";
import { canPay, formatTime, holdEndsAt } from "@/lib/booking";
import { formatDate, formatPrice } from "@/lib/format";
import type { Booking } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { PageLoader } from "@/components/ui/Spinner";

type Variant = "success" | "failed" | "cancelled";

// Why a payment failed, in words a customer understands. The server puts the reason in the URL.
const REASONS: Record<string, string> = {
  payment_failed: "The payment did not go through. No money was taken.",
  validation_failed: "We could not verify this payment with SSLCommerz, so the booking was not confirmed.",
  dates_taken:
    "Your payment arrived, but someone else booked these dates while you were paying. " +
    "Your booking was cancelled and the full amount is being refunded to your payment method automatically.",
  booking_not_pending:
    "Your payment arrived, but this booking was no longer open. The full amount is being refunded to your payment method automatically.",
  missing_data: "The payment gateway did not send the payment details.",
  verify_error:
    "We could not check your payment right now. If money was taken, your booking will be " +
    "confirmed automatically in a few minutes. Please check My bookings.",
};

const CONTENT = {
  success: { icon: "✅", title: "Payment successful", color: "text-emerald-700" },
  failed: { icon: "❌", title: "Payment failed", color: "text-red-700" },
  cancelled: { icon: "↩️", title: "Payment cancelled", color: "text-gray-800" },
};

// SSLCommerz → our server (which verifies the payment) → redirects the browser here.
// This page only SHOWS the result. It never decides that a payment succeeded:
// the booking's status in the database (set by the server) is the truth.
export function PaymentResult({ variant }: { variant: Variant }) {
  const params = useSearchParams();
  const bookingId = params.get("bookingId");
  const reason = params.get("reason");
  const { user, loading: authLoading } = useAuth();
  const payNow = usePayNow();

  const bookingQuery = useQuery({
    queryKey: ["booking", bookingId],
    queryFn: () => api<Booking>(`/bookings/${bookingId}`),
    enabled: !!bookingId && !!user, // reading a booking needs a login
  });
  const booking = bookingQuery.data?.data;
  const content = CONTENT[variant];

  if (authLoading || (bookingQuery.isPending && bookingQuery.fetchStatus !== "idle")) {
    return <PageLoader label="Checking your booking..." />;
  }

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-4 rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
      <p className="text-5xl">{content.icon}</p>
      <h1 className={`text-2xl font-bold ${content.color}`}>{content.title}</h1>

      <p className="text-gray-600">
        {variant === "success" && "Your booking is paid. The owner will approve it soon, and you can follow it in My bookings."}
        {variant === "failed" && (REASONS[reason ?? ""] ?? "Something went wrong with the payment.")}
        {variant === "cancelled" && "You left the payment page before paying. No money was taken."}
      </p>

      {booking && (
        <div className="w-full rounded-xl bg-gray-50 p-4 text-left text-sm">
          <p className="font-semibold">{booking.vehicle?.title ?? "Vehicle"}</p>
          <p className="text-gray-500">
            {formatDate(booking.startDate)} – {formatDate(booking.endDate)} · {booking.totalDays} day
            {booking.totalDays > 1 ? "s" : ""}
          </p>
          <p className="mt-1 font-bold">{formatPrice(booking.totalPrice)}</p>
        </div>
      )}

      {/* Not paid yet, and the 30-minute hold is still running: let them try again */}
      {booking && variant !== "success" && canPay(booking) && (
        <div className="flex w-full flex-col gap-2">
          <Button onClick={() => payNow.mutate(booking._id)} loading={payNow.isPending || payNow.isSuccess}>
            Try paying again
          </Button>
          <p className="text-xs text-gray-500">Your dates are held until {formatTime(holdEndsAt(booking))}.</p>
          {payNow.isError && <p className="text-sm text-red-600">{payNow.error.message}</p>}
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-4 text-sm font-medium">
        {user?.role === "customer" && (
          <Link href="/dashboard/customer/bookings" className="text-emerald-700 hover:underline">
            My bookings
          </Link>
        )}
        <Link href="/vehicles" className="text-emerald-700 hover:underline">
          Browse vehicles
        </Link>
      </div>
    </div>
  );
}
