"use client";

import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";

// Start SSLCommerz payment for an existing (pending) booking, then leave our site
// for the payment page. Used by "Book & pay", "Pay now" and "Try again".
export function usePayNow() {
  return useMutation({
    mutationFn: async (bookingId: string) => {
      const { data } = await api<{ url: string }>("/payments/init", { method: "POST", body: { bookingId } });
      return data.url;
    },
    // A full page navigation, not router.push: SSLCommerz is another website
    onSuccess: (url) => {
      window.location.href = url;
    },
  });
}
