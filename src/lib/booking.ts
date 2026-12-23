import { todayInDhaka } from "./dates";
import type { Booking } from "./types";

// Must match PENDING_HOLD_MINUTES on the server (server/src/models/booking.model.ts).
// The server is the one that enforces it; the client only uses it to show
// "Expired" and a countdown instead of a "Pay now" button that would fail.
export const PENDING_HOLD_MINUTES = 30;

export function holdEndsAt(booking: Pick<Booking, "createdAt">) {
  return new Date(new Date(booking.createdAt).getTime() + PENDING_HOLD_MINUTES * 60 * 1000);
}

// Can this booking still be paid?
export function canPay(booking: Pick<Booking, "status" | "createdAt">) {
  return booking.status === "pending" && holdEndsAt(booking).getTime() > Date.now();
}

// What we show as the status: an unpaid booking whose hold ran out is "expired",
// even though the database still says "pending"
export type DisplayStatus = Booking["status"] | "expired";

export function displayStatus(booking: Pick<Booking, "status" | "createdAt">): DisplayStatus {
  if (booking.status === "pending" && !canPay(booking)) return "expired";
  return booking.status;
}

// "12:45 PM"
export function formatTime(date: Date) {
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

// ---- Cancelling a paid booking ----

// Must match CUSTOMER_CANCEL_FEE_PERCENT on the server (server/src/services/refund.ts).
// The server works out the real refund; this is only to tell the customer beforehand.
export const CUSTOMER_CANCEL_FEE_PERCENT = 2;

// A customer can cancel an unpaid booking, or a paid / approved one until the rental starts
export function canCustomerCancel(booking: Pick<Booking, "status" | "createdAt" | "startDate">) {
  if (booking.status === "pending") return canPay(booking);
  if (booking.status === "paid" || booking.status === "approved") {
    return booking.startDate.slice(0, 10) > todayInDhaka();
  }
  return false;
}

// What the customer gets back if they cancel a paid booking themselves
export function customerRefundPreview(totalPrice: number) {
  const charge = Math.round((totalPrice * CUSTOMER_CANCEL_FEE_PERCENT) / 100);
  return { charge, refund: totalPrice - charge };
}
