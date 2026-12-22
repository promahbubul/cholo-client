import { Suspense } from "react";
import { PaymentResult } from "@/components/bookings/PaymentResult";
import { PageLoader } from "@/components/ui/Spinner";

// SSLCommerz sends the customer back here (through our server, which verifies the payment)
export default function PaymentCancelledPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10">
      <Suspense fallback={<PageLoader />}>
        <PaymentResult variant="cancelled" />
      </Suspense>
    </main>
  );
}
